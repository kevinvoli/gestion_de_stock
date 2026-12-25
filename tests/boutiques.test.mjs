// Vérifie que les boutiques sont séparées : invitation, comptes, données, site et photos.
import assert from 'node:assert/strict';
import net from 'node:net';
import { test } from 'node:test';
import { ADMIN_EMAIL, ADMIN_PASSWORD, appel, attendre, connexion, MDP, ok, ressource, suffixe } from './commun.mjs';

const API = process.env.API_URL ?? 'http://127.0.0.1:3003';
const admin = await connexion(ADMIN_EMAIL, ADMIN_PASSWORD);
const numero = () => `07${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`;
const inscrire = (corps, token = admin) => appel('POST', 'boutiques', { token, corps });

/** Inscrit puis valide une boutique, comme le font le super administrateur et la personne invitée. */
async function creerBoutique(nom) {
  const telephone = numero();
  const { id, code, slug } = ok(await inscrire({ nom, responsable: 'Awa Test', telephone, adresse: 'Marché central' }));
  ok(await appel('POST', 'invitations/valider', {
    corps: { telephone, code, nom, adresse: 'Marché central', responsable: 'Awa Test', password: MDP },
  }));
  const session = ok(await appel('POST', 'gateway/login', { corps: { email: telephone, password: MDP } }));
  return { id, slug, telephone, token: session.token, session };
}

const awa = await creerBoutique(`Chez Awa ${suffixe}`);
const MODULES = {
  ServiceStock: ['produit', 'categorie', 'mouvementsStock', 'stockRangement', 'entrepot', 'rayon', 'rangement'],
  ServiceCommande: ['commande', 'detailCommande', 'fournisseur', 'paiement', 'livraison', 'client', 'interaction', 'campagne'],
  ServiceNotif: ['notification'],
  logService: ['corbeille'],
};

/** Remplit une boutique avec au moins une ligne de chaque type. */
async function remplir(token, marque) {
  const r = (service, module) => ressource(token, service, module);
  const creer = async (service, module, corps) => ok(await r(service, module).creer(corps));
  const categorie = await creer('ServiceStock', 'categorie', { nom: `Catégorie ${marque}` });
  const produit = await creer('ServiceStock', 'produit', {
    nom: `Produit ${marque}`, categorieId: categorie.id, stockActuel: 20, seuilAlerte: 1, prixVente: 1000, enVente: true,
  });
  const entrepot = await creer('ServiceStock', 'entrepot', { nom: `Entrepôt ${marque}`, adresse: 'Ici' });
  const rayon = await creer('ServiceStock', 'rayon', { nom: `Rayon ${marque}`, entrepotId: entrepot.id });
  await creer('ServiceStock', 'rangement', { nom: `Rangement ${marque}`, rayonId: rayon.id });
  await creer('ServiceStock', 'mouvementsStock', { typeMouvement: 'entrée', produitId: produit.id, quantite: 5 });
  const client = await creer('ServiceCommande', 'client', { nom: `Client ${marque}`, telephone: numero() });
  await creer('ServiceCommande', 'fournisseur', { nom: `Fournisseur ${marque}` });
  await creer('ServiceCommande', 'interaction', { clientId: client.id, type: 'appel', contenu: marque });
  await creer('ServiceCommande', 'campagne', { nom: `Campagne ${marque}`, type: 'live', canal: 'tiktok', dateDebut: '2026-12-01' });
  const commande = await creer('ServiceCommande', 'commande', {
    typeCommande: 'vente', clientId: client.id, details: [{ produitId: produit.id, quantite: 2, prixUnitaire: 1000 }],
  });
  ok(await r('ServiceCommande', 'commande').modifier(commande.id, { statut: 'validée' }));
  await creer('ServiceCommande', 'paiement', { commandeId: commande.id, type: 'paiement', montant: 500, moyen: 'espèces' });
  await creer('ServiceCommande', 'livraison', { commandeId: commande.id, adresse: 'Là-bas' });
  await creer('ServiceNotif', 'notification', { typeNotification: 'essai', message: marque });
  const jetable = await creer('ServiceStock', 'categorie', { nom: `Supprimée ${marque}` });
  ok(await r('ServiceStock', 'categorie').supprimer(jetable.id));
  return { produit, client, commande };
}

test('invitation : sans inscription, avec un mauvais code ou un autre numéro, rien ne se crée', async () => {
  const telephone = numero();
  const invitation = ok(await inscrire({ nom: `Invitée ${suffixe}`, responsable: 'Fatou Test', telephone }));
  assert.match(invitation.code, /^\d{8}$/);
  assert.equal(invitation.statut, 'invitée');
  assert.equal(invitation.codeEmpreinte, undefined);

  const lire = (corps) => appel('POST', 'invitations/lire', { corps });
  const faux = invitation.code === '00000000' ? '11111111' : '00000000';
  const inconnu = await lire({ telephone: numero(), code: invitation.code });
  const mauvais = await lire({ telephone, code: faux });
  assert.equal(inconnu.statut, 400);
  assert.deepEqual(mauvais, inconnu, 'un numéro invité ne doit pas se deviner');

  // Avec l'indicatif et des espaces, c'est le même numéro
  const lue = ok(await lire({ telephone: `+225 ${telephone}`, code: invitation.code }));
  assert.equal(lue.nom, `Invitée ${suffixe}`);
  // Le site n'existe pas encore, et personne ne peut se connecter
  assert.equal((await appel('GET', `boutique/${invitation.slug}`)).statut, 404);

  // Un nouveau code remplace l'ancien
  const nouvelle = ok(await appel('POST', `boutiques/${invitation.id}/invitation`, { token: admin }));
  if (nouvelle.code !== invitation.code) assert.equal((await lire({ telephone, code: invitation.code })).statut, 400);
  ok(await appel('DELETE', `boutiques/${invitation.id}`, { token: admin }));
  assert.equal((await lire({ telephone, code: nouvelle.code })).statut, 400);
});

test('invitation : dix codes faux bloquent l’invitation, et elle ne sert qu’une fois', async () => {
  const telephone = numero();
  const nom = `Bloquée ${suffixe}`;
  const { id, code } = ok(await inscrire({ nom, responsable: 'Mia Test', telephone }));
  const entetes = { 'X-Forwarded-For': '203.0.113.7' };
  const lire = (c) => appel('POST', 'invitations/lire', { entetes, corps: { telephone, code: c } });
  const faux = code === '00000000' ? '11111111' : '00000000';
  for (let i = 0; i < 10; i++) await lire(faux);
  assert.equal((await lire(code)).statut, 400);

  const { code: nouveau } = ok(await appel('POST', `boutiques/${id}/invitation`, { token: admin }));
  const corps = { telephone, code: nouveau, nom, responsable: 'Mia Test', password: MDP };
  const valider = () => appel('POST', 'invitations/valider', { entetes, corps });
  // Deux appuis en même temps : une seule boutique
  const statuts = (await Promise.all([valider(), valider()])).map((r) => r.statut).sort();
  assert.equal(statuts[0], 201);
  assert.ok(statuts[1] >= 400);
  assert.equal((await valider()).statut, 400);
  assert.equal((await appel('DELETE', `boutiques/${id}`, { token: admin })).statut, 409);
});

test('deux boutiques remplies ne voient jamais les données de l’autre', async () => {
  const marques = [[admin, `UN-${suffixe}`], [awa.token, `DEUX-${suffixe}`]];
  const donnees = [];
  for (const [token, marque] of marques) donnees.push(await remplir(token, marque));

  for (const [i, [token, marque]] of marques.entries()) {
    const autre = marques[1 - i][1];
    for (const [service, modules] of Object.entries(MODULES)) {
      for (const module of modules) {
        const lignes = ok(await ressource(token, service, module).lister());
        const texte = JSON.stringify(lignes);
        assert.ok(lignes.length > 0, `${module} doit avoir des lignes`);
        assert.ok(!texte.includes(autre), `${module} montre des données de l'autre boutique`);
        if (['produit', 'client', 'notification', 'campagne'].includes(module)) assert.ok(texte.includes(marque));
      }
    }
  }
  // Awa vient de commencer : elle n'a que ses propres lignes, pas une de plus
  assert.equal(ok(await ressource(awa.token, 'ServiceStock', 'produit').lister()).length, 1);
  assert.equal(ok(await ressource(awa.token, 'ServiceCommande', 'commande').lister()).length, 1);
  const comptes = ok(await ressource(awa.token, 'authService', 'utilisateurs').lister());
  assert.deepEqual(comptes.map((c) => c.email), [awa.telephone]);

  // Le stock vendu chez l'une ne bouge pas chez l'autre
  for (const [i, [token]] of marques.entries()) {
    assert.equal(ok(await ressource(token, 'ServiceStock', 'produit').lire(donnees[i].produit.id)).stockActuel, 23);
  }
  const indicateurs = JSON.stringify(ok(await appel('GET', 'indicateurs?jours=30', { token: awa.token })));
  assert.ok(indicateurs.includes(marques[1][1]) && !indicateurs.includes(marques[0][1]));
});

test('les numéros d’une boutique ne donnent rien chez l’autre, et une modification reste chez soi', async () => {
  const chezAdmin = ressource(admin, 'ServiceCommande', 'fournisseur');
  let dernier;
  for (let i = 0; i < 3; i++) dernier = ok(await chezAdmin.creer({ nom: `Réservé ${i} ${suffixe}` }));
  const chezAwa = ressource(awa.token, 'ServiceCommande', 'fournisseur');
  assert.equal((await chezAwa.lire(dernier.id)).statut, 404);
  assert.equal((await chezAwa.modifier(dernier.id, { nom: 'Pris' })).statut, 404);
  assert.equal((await chezAwa.supprimer(dernier.id)).statut, 404);
  assert.equal(ok(await chezAdmin.lire(dernier.id)).nom, `Réservé 2 ${suffixe}`);
});

test('un élément ne peut pas être lié à celui d’une autre boutique', async () => {
  const creer = async (service, module, corps) => ok(await ressource(admin, service, module).creer(corps));
  const categorie = await creer('ServiceStock', 'categorie', { nom: `Lien ${suffixe}` });
  const produit = await creer('ServiceStock', 'produit', { nom: `Lien ${suffixe}`, categorieId: categorie.id, stockActuel: 5, seuilAlerte: 1 });
  const entrepot = await creer('ServiceStock', 'entrepot', { nom: `Lien ${suffixe}`, adresse: 'x' });
  const rayon = await creer('ServiceStock', 'rayon', { nom: `Lien ${suffixe}`, entrepotId: entrepot.id });
  const rangement = await creer('ServiceStock', 'rangement', { nom: `Lien ${suffixe}`, rayonId: rayon.id });
  const client = await creer('ServiceCommande', 'client', { nom: `Lien ${suffixe}` });
  const commande = await creer('ServiceCommande', 'commande', {
    typeCommande: 'vente', clientId: client.id, details: [{ produitId: produit.id, quantite: 1, prixUnitaire: 100 }],
  });
  const role = await creer('authService', 'roles', { nom: `Lien ${suffixe}` });

  const chez = (service, module) => ressource(awa.token, service, module);
  const [mien] = ok(await chez('ServiceStock', 'produit').lister());
  const [monClient] = ok(await chez('ServiceCommande', 'client').lister());
  const refus = {
    'produit créé': chez('ServiceStock', 'produit').creer({ nom: 'x', categorieId: categorie.id, stockActuel: 1, seuilAlerte: 1 }),
    'produit modifié': chez('ServiceStock', 'produit').modifier(mien.id, { categorieId: categorie.id }),
    'catégorie parente': chez('ServiceStock', 'categorie').creer({ nom: 'x', parentId: categorie.id }),
    rayon: chez('ServiceStock', 'rayon').creer({ nom: 'x', entrepotId: entrepot.id }),
    rangement: chez('ServiceStock', 'rangement').creer({ nom: 'x', rayonId: rayon.id }),
    'mouvement, produit': chez('ServiceStock', 'mouvementsStock').creer({ typeMouvement: 'entrée', produitId: produit.id, quantite: 1 }),
    'mouvement, rangement': chez('ServiceStock', 'mouvementsStock').creer({
      typeMouvement: 'entrée', produitId: mien.id, quantite: 1, rangementId: rangement.id,
    }),
    'commande, client': chez('ServiceCommande', 'commande').creer({
      typeCommande: 'vente', clientId: client.id, details: [{ produitId: mien.id, quantite: 1, prixUnitaire: 1 }],
    }),
    'commande, produit': chez('ServiceCommande', 'commande').creer({
      typeCommande: 'vente', clientId: monClient.id, details: [{ produitId: produit.id, quantite: 1, prixUnitaire: 1 }],
    }),
    paiement: chez('ServiceCommande', 'paiement').creer({ commandeId: commande.id, type: 'paiement', montant: 1, moyen: 'espèces' }),
    livraison: chez('ServiceCommande', 'livraison').creer({ commandeId: commande.id, adresse: 'x' }),
    échange: chez('ServiceCommande', 'interaction').creer({ clientId: client.id, type: 'appel', contenu: 'x' }),
    compte: chez('authService', 'utilisateurs').creer({ email: numero(), password: MDP, name: 'Test', roleId: role.id }),
  };
  for (const [nom, demande] of Object.entries(refus)) {
    const { statut } = await demande;
    assert.ok(statut >= 400 && statut < 500, `${nom} : réponse ${statut}`);
  }
  assert.equal(ok(await ressource(admin, 'ServiceStock', 'produit').lire(produit.id)).stockActuel, 5);
  // La liste commune des permissions ne montre pas les rôles des autres
  assert.ok(!JSON.stringify(ok(await chez('authService', 'permission').lister())).includes(`Lien ${suffixe}`));
});

test('une amie demande une boutique : rien ne s’ouvre avant l’accord', async () => {
  const telephone = numero();
  const entetes = { 'X-Forwarded-For': '203.0.113.9' };
  const nom = `Amie ${suffixe}`;
  const demander = (corps) => appel('POST', 'invitations/demander', { entetes, corps: { nom, responsable: 'Lina Test', telephone, ...corps } });
  ok(await demander({ message: 'Je vends des sacs' }));
  const demandes = async () => ok(await appel('GET', 'boutiques', { token: admin })).filter((b) => b.nom === nom);
  const [demande] = await demandes();
  assert.equal(demande.statut, 'demandée');
  assert.equal((await appel('GET', `boutique/${demande.slug}`)).statut, 404);
  assert.equal((await appel('PATCH', `boutiques/${demande.id}`, { token: admin, corps: { statut: 'active' } })).statut, 400);
  await demander(); // la même personne insiste
  assert.equal((await demandes()).length, 1);
  assert.equal((await demander({ telephone: 'abc' })).statut, 400);

  const { code } = ok(await appel('POST', `boutiques/${demande.id}/invitation`, { token: admin }));
  ok(await appel('POST', 'invitations/valider', { entetes, corps: { telephone, code, nom, responsable: 'Lina Test', password: MDP } }));
  const token = await connexion(telephone, MDP);
  assert.deepEqual(ok(await ressource(token, 'ServiceStock', 'produit').lister()), []);
});

test('beaucoup de demandes en même temps restent chacune dans leur boutique', async () => {
  const demandes = Array.from({ length: 40 }, (_, i) => (i % 2 ? awa.token : admin));
  const reponses = await Promise.all(demandes.map((token) => ressource(token, 'ServiceStock', 'produit').lister()));
  reponses.forEach((reponse, i) => {
    const texte = JSON.stringify(ok(reponse));
    assert.equal(texte.includes(`Produit DEUX-${suffixe}`), i % 2 === 1);
    assert.equal(texte.includes(`Produit UN-${suffixe}`), i % 2 === 0);
  });
});

test('une boutique ne peut pas gérer les autres, même en se donnant le droit', async () => {
  assert.equal((await inscrire({ nom: 'Pirate', responsable: 'Awa Test', telephone: numero() }, awa.token)).statut, 403);
  // Elle ne change pas la liste commune des ressources
  assert.equal((await ressource(awa.token, 'authService', 'ressources').creer({ nom: 'pirate', serviceName: 'x' })).statut, 403);
  const role = ok(await ressource(awa.token, 'authService', 'roles').lister())[0];
  const permissions = ok(await ressource(awa.token, 'authService', 'permission').lister()).map((p) => p.id);
  ok(await ressource(awa.token, 'authService', 'rolepermission').modifier(role.id, { permissions }));
  assert.equal((await appel('GET', 'boutiques', { token: awa.token })).statut, 403);
  assert.equal((await appel('PATCH', 'boutiques/1', { token: awa.token, corps: { nom: 'Prise' } })).statut, 403);
});

test('le site de chaque boutique a ses produits, ses réglages et ses commandes', async () => {
  const site = (chemin = '') => appel('GET', `boutique/${awa.slug}${chemin}`);
  const produits = ok(await site('/produits'));
  assert.deepEqual(produits.map((p) => p.nom), [`Produit DEUX-${suffixe}`]);
  assert.ok(!JSON.stringify(ok(await appel('GET', 'boutique/principale/produits'))).includes('DEUX-'));

  const regler = (corps, token = awa.token) => appel('PATCH', 'gateway/1?service=ServiceCommande&module=reglages', { token, corps });
  ok(await regler({ slogan: `Slogan ${suffixe}`, couleur: '#0a7d4f' }));
  assert.equal((await regler({ couleur: 'red;background:url(x)' })).statut, 400);
  assert.equal((await regler({ tiktok: 'javascript:alert(1)' })).statut, 400);
  assert.equal((await regler({ logoUrl: 'javascript:alert(1)' })).statut, 400);
  const reglages = ok(await site());
  assert.equal(reglages.slogan, `Slogan ${suffixe}`);
  assert.equal(reglages.whatsapp, awa.telephone);
  assert.notEqual(ok(await appel('GET', 'boutique/principale')).slogan, `Slogan ${suffixe}`);

  const recu = ok(await appel('POST', `boutique/${awa.slug}/commandes`, {
    corps: { nom: 'Client Site', telephone: numero(), adresse: 'Quartier', lignes: [{ produitId: produits[0].id, quantite: 1 }] },
  }));
  ok(await site(`/suivi/${recu.codeSuivi}`));
  assert.equal((await appel('GET', `boutique/principale/suivi/${recu.codeSuivi}`)).statut, 404);
  // L'alerte arrive dans la bonne boutique, alors qu'elle part après la réponse
  const alertes = async (token) =>
    ok(await ressource(token, 'ServiceNotif', 'notification').lister()).filter((n) => n.typeNotification === 'commande_site');
  await attendre(async () => (await alertes(awa.token)).length === 1);
});

test('photos : seules les vraies images sont gardées, dans le dossier de la boutique', async () => {
  const envoyer = (contenu, token = awa.token) => {
    const corps = new FormData();
    corps.append('photo', new Blob([contenu], { type: 'image/png' }), 'photo.png');
    return fetch(`${API}/photos`, { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {}, body: corps });
  };
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  assert.equal((await envoyer(png, null)).status, 401);
  assert.equal((await envoyer('<script>alert(1)</script>')).status, 400);
  assert.equal((await envoyer(Buffer.concat([png, Buffer.alloc(5 * 1024 * 1024)]))).status, 413);
  const reponse = await envoyer(png);
  assert.equal(reponse.status, 201);
  const { url } = await reponse.json();
  assert.match(url, new RegExp(`^/photos/${awa.id}/`));
  const photo = await fetch(API + url);
  assert.equal(photo.headers.get('content-type'), 'image/png');
  assert.equal(photo.headers.get('x-content-type-options'), 'nosniff');
  assert.equal((await fetch(`${API}/photos/${awa.id}/..%2F..%2F.env`)).status, 404);
  const produits = ressource(awa.token, 'ServiceStock', 'produit');
  const [produit] = ok(await produits.lister());
  assert.equal(ok(await produits.modifier(produit.id, { imageUrl: url })).imageUrl, url);
});

test('connexion : le numéro marche sous plusieurs formes, et chaque boutique a ses comptes', async () => {
  const seConnecter = (corps) => appel('POST', 'gateway/login', { corps });
  const espace = awa.telephone.replace(/(\d\d)/g, '$1 ').trim();
  assert.equal(ok(await seConnecter({ email: espace, password: MDP })).boutique.slug, awa.slug);
  assert.equal(ok(await seConnecter({ email: `+225${awa.telephone}`, password: MDP, rester: true })).boutique.id, awa.id);
  // Un identifiant n'existe que dans une boutique, quelle que soit la façon de l'écrire
  const doublon = { email: `+225${awa.telephone}`, password: MDP, name: 'Doublon', roleId: null };
  assert.equal((await ressource(admin, 'authService', 'utilisateurs').creer(doublon)).statut, 409);
});

test('suspendre bloque aussitôt, et un nouveau mot de passe déconnecte l’ancien téléphone', async () => {
  const nour = await creerBoutique(`Chez Nour ${suffixe}`);
  const produits = () => ressource(nour.token, 'ServiceStock', 'produit').lister();
  const changer = (statut) => appel('PATCH', `boutiques/${nour.id}`, { token: admin, corps: { statut } });
  ok(await produits());
  ok(await changer('suspendue'));
  assert.equal((await produits()).statut, 401);
  assert.equal((await appel('GET', `boutique/${nour.slug}`)).statut, 404);
  assert.equal((await appel('POST', 'gateway/login', { corps: { email: nour.telephone, password: MDP } })).statut, 401);
  ok(await changer('active'));
  ok(await produits());

  ok(await appel('POST', `boutiques/${nour.id}/acces`, { token: admin, corps: { password: `${MDP}-2` } }));
  assert.equal((await produits()).statut, 401);
  assert.ok(await connexion(nour.telephone, `${MDP}-2`));
  assert.equal((await appel('PATCH', 'boutiques/1', { token: admin, corps: { statut: 'suspendue' } })).statut, 400);
});

test('un message valide mais sans boutique n’atteint aucune donnée', async () => {
  const cle = process.env.SERVICE_API_KEY;
  assert.ok(cle, 'SERVICE_API_KEY doit être donnée au test');
  const envoyer = (boutique) =>
    new Promise((resolve, reject) => {
      const prise = net.connect(3001, '127.0.0.1', () => {
        const message = JSON.stringify({
          pattern: { cmd: 'findAll_produit' }, id: '1',
          data: { cleApi: cle, boutique, user: { user: {}, permission: [{ action: 'read', module: 'produits' }] }, data: {} },
        });
        prise.write(`${message.length}#${message}`);
      });
      prise.once('data', (d) => { resolve(d.toString()); prise.destroy(); });
      prise.once('error', reject);
    });
  assert.match(await envoyer(undefined), /"statusCode":500/);
  assert.match(await envoyer('1'), /"statusCode":500/);
  assert.match(await envoyer(999999), /"response":\[\]/);
  assert.match(await envoyer(1), /"response":\[\{/);
});
