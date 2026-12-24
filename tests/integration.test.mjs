// Vérifie les parcours principaux à travers la gateway, tous les services étant démarrés.
// Usage : voir « Tests » dans le README. À lancer sur une base de test, jamais sur la vraie.
import assert from 'node:assert/strict';
import net from 'node:net';
import { test } from 'node:test';

const API = process.env.API_URL ?? 'http://127.0.0.1:3003';
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
const suffixe = Date.now().toString(36);
const MDP = 'motdepasse-test';

async function appel(methode, chemin, { token, corps, entetes = {} } = {}) {
  const reponse = await fetch(`${API}/${chemin}`, {
    method: methode,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...entetes,
    },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  return { statut: reponse.status, corps: await reponse.json().catch(() => null) };
}

const ressource = (token, service, module) => {
  const cible = `?service=${service}&module=${module}`;
  return {
    lister: () => appel('GET', `gateway${cible}`, { token }),
    lire: (id) => appel('GET', `gateway/${id}${cible}`, { token }),
    creer: (corps) => appel('POST', `gateway/create${cible}`, { token, corps }),
    modifier: (id, corps) => appel('PATCH', `gateway/${id}${cible}`, { token, corps }),
    supprimer: (id) => appel('DELETE', `gateway/${id}${cible}`, { token }),
  };
};

const connexion = async (email, password) =>
  (await appel('POST', 'gateway/login', { corps: { email, password } })).corps?.token;

const attendre = async (condition) => {
  for (let i = 0; i < 30; i++) {
    const valeur = await condition();
    if (valeur) return valeur;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.fail('condition non remplie après 3 secondes');
};

const admin = await connexion(ADMIN_EMAIL, ADMIN_PASSWORD);
assert.ok(admin, 'la connexion administrateur doit fonctionner');

const produits = ressource(admin, 'ServiceStock', 'produit');
const categories = ressource(admin, 'ServiceStock', 'categorie');
const mouvements = ressource(admin, 'ServiceStock', 'mouvementsStock');
const utilisateurs = ressource(admin, 'authService', 'utilisateurs');
const roles = ressource(admin, 'authService', 'roles');
const commandes = ressource(admin, 'ServiceCommande', 'commande');

const ok = (reponse) => {
  assert.ok(reponse.statut < 300, `réponse ${reponse.statut} : ${JSON.stringify(reponse.corps)}`);
  return reponse.corps;
};
const nouvelleCategorie = async () => ok(await categories.creer({ nom: `Cat ${suffixe}`, description: 'x' }));
const nouveauProduit = async (stockActuel = 10, seuilAlerte = 2) =>
  ok(await produits.creer({
    nom: `Produit ${suffixe}`, description: 'x', categorieId: (await nouvelleCategorie()).id, stockActuel, seuilAlerte,
  }));
const stock = async (id) => ok(await produits.lire(id)).stockActuel;

async function compte(nom, droits) {
  const email = `${nom}-${suffixe}@test.fr`;
  const role = ok(await roles.creer({ nom: `${nom}-${suffixe}` }));
  const permissions = ok(await ressource(admin, 'authService', 'permission').lister())
    .filter((p) => droits.includes(`${p.action} ${p.module}`))
    .map((p) => p.id);
  assert.equal(permissions.length, droits.length);
  ok(await ressource(admin, 'authService', 'rolepermission').modifier(role.id, { permissions }));
  const user = ok(await utilisateurs.creer({ email, password: MDP, name: nom, roleId: role.id }));
  return { user, role, email, token: await connexion(email, MDP) };
}

test('connexion : mauvais mot de passe et e-mail inconnu donnent la même réponse', async () => {
  const faux = await appel('POST', 'gateway/login', { corps: { email: ADMIN_EMAIL, password: 'non' } });
  const inconnu = await appel('POST', 'gateway/login', { corps: { email: 'x@x.fr', password: 'non' } });
  assert.equal(faux.statut, 401);
  assert.deepEqual([inconnu.statut, inconnu.corps.message], [401, faux.corps.message]);
});

test('sans jeton ou avec un faux jeton, tout est refusé', async () => {
  const chemin = 'gateway?service=ServiceStock&module=produit';
  assert.equal((await appel('GET', chemin)).statut, 401);
  assert.equal((await appel('GET', chemin, { token: 'faux' })).statut, 401);
  assert.equal((await appel('GET', 'journal-services')).statut, 401);
});

test('un nouvel inscrit n’a aucun droit et ne peut pas choisir son rôle', async () => {
  const email = `inscrit-${suffixe}@test.fr`;
  const inscription = await appel('POST', 'gateway/create_user', {
    corps: { email, password: MDP, name: 'Inscrit', roleId: 1, isAdmin: true },
  });
  assert.deepEqual(Object.keys(ok(inscription)).sort(), ['email', 'id', 'name']);
  assert.equal(ok(await utilisateurs.lire(inscription.corps.id)).roleId, null);
  const token = await connexion(email, MDP);
  assert.ok(token);
  assert.equal((await ressource(token, 'ServiceStock', 'produit').lister()).statut, 403);

  const doublon = await appel('POST', 'gateway/create_user', { corps: { email, password: MDP, name: 'Bis' } });
  assert.equal(doublon.statut, 409);
});

test('les droits d’un rôle sont respectés et un retrait agit tout de suite', async () => {
  const { token, role } = await compte('lecteur', ['read categories', 'read produits']);
  const cat = ressource(token, 'ServiceStock', 'categorie');
  ok(await cat.lister());
  assert.equal((await cat.creer({ nom: 'interdit' })).statut, 403);

  // Ne peut pas s'attribuer des droits
  const tous = ok(await ressource(admin, 'authService', 'permission').lister()).map((p) => p.id);
  const vol = await ressource(token, 'authService', 'rolepermission').modifier(role.id, { permissions: tous });
  assert.equal(vol.statut, 403);

  // Ne peut pas glisser de fausses permissions dans le contenu
  const produit = await nouveauProduit();
  const force = await ressource(token, 'ServiceStock', 'produit').modifier(produit.id, {
    nom: 'pirate',
    user: { user: {}, permission: [{ action: 'read', module: 'produits' }, { action: 'update', module: 'produits' }] },
    data: { id: produit.id, nom: 'pirate' },
  });
  assert.equal(force.statut, 403);

  ok(await ressource(admin, 'authService', 'rolepermission').modifier(role.id, { permissions: [] }));
  assert.equal((await cat.lister()).statut, 403);
});

test('les routes et messages internes demandent la clé de service', async () => {
  const faux = { nom: 'ServiceStock', host: '192.0.2.1', port: '1', protocole: 'tcp', cleApi: 'nimporte-quoi' };
  assert.equal((await appel('POST', 'discovery/register', { corps: faux })).statut, 401);
  assert.equal((await appel('POST', 'interne/appel', { corps: {} })).statut, 401);
  const interne = await appel('GET', 'gateway?service=ServiceStock&module=interne_appliquer', { token: admin });
  assert.equal(interne.statut, 400);

  // Appel direct au service de stock, sans passer par la gateway
  const reponse = await new Promise((resolve, reject) => {
    const connexionTcp = net.connect(3001, '127.0.0.1', () => {
      const message = JSON.stringify({
        pattern: { cmd: 'findAll_produit' }, id: '1',
        data: { user: { user: {}, permission: [{ action: 'read', module: 'produits' }] }, data: {} },
      });
      connexionTcp.write(`${message.length}#${message}`);
    });
    connexionTcp.once('data', (d) => { resolve(d.toString()); connexionTcp.destroy(); });
    connexionTcp.once('error', reject);
  });
  assert.match(reponse, /"statusCode":401/);
});

test('utilisateurs : pas de mot de passe exposé, et il reste haché après modification', async () => {
  const { user, email } = await compte('employe', []);
  for (const corps of [user, ok(await utilisateurs.lire(user.id)), ...ok(await utilisateurs.lister())]) {
    assert.ok(!('password' in corps) && !('salt' in corps));
  }
  ok(await utilisateurs.modifier(user.id, { password: 'nouveau-mot-de-passe' }));
  assert.ok(await connexion(email, 'nouveau-mot-de-passe'));
  assert.equal(await connexion(email, MDP), undefined);
  ok(await utilisateurs.supprimer(user.id));
  assert.equal((await utilisateurs.lire(user.id)).statut, 404);
});

test('rôles : nom obligatoire et unique, ressource créée avec ses permissions', async () => {
  assert.equal((await roles.creer({})).statut, 400);
  const role = ok(await roles.creer({ nom: `magasinier-${suffixe}`, description: 'd' }));
  assert.equal((await roles.creer({ nom: role.nom })).statut, 409);
  assert.equal(ok(await roles.modifier(role.id, { description: 'e' })).description, 'e');

  const ressources = ressource(admin, 'authService', 'ressources');
  const creee = ok(await ressources.creer({ nom: `res${suffixe}`, serviceName: 'ServiceStock' }));
  assert.equal(creee.permission.length, 4);
  ok(await ressources.supprimer(creee.id));
});

test('modifier un élément ne touche que celui de l’adresse', async () => {
  const a = await nouvelleCategorie();
  const b = await nouvelleCategorie();
  const modifiee = ok(await categories.modifier(b.id, { id: a.id, nom: 'B modifiée' }));
  assert.deepEqual([modifiee.id, modifiee.nom, modifiee.description], [b.id, 'B modifiée', 'x']);
  assert.equal(ok(await categories.lire(a.id)).nom, a.nom);
  assert.equal((await categories.modifier(999999, { nom: 'x' })).statut, 404);
  assert.equal((await categories.modifier(a.id, { parentId: a.id })).statut, 400);
});

test('emplacements : entrepôt, rayon, rangement', async () => {
  const entrepot = ok(await ressource(admin, 'ServiceStock', 'entrepot').creer({ nom: 'E', adresse: 'Abidjan' }));
  const rayon = ok(await ressource(admin, 'ServiceStock', 'rayon').creer({ nom: 'R', entrepotId: entrepot.id }));
  const rangement = ok(await ressource(admin, 'ServiceStock', 'rangement').creer({ nom: 'G', rayonId: rayon.id }));
  const produit = await nouveauProduit();
  const mouvement = ok(await mouvements.creer({
    typeMouvement: 'entrée', quantite: 1, rangementId: rangement.id, produitId: produit.id, date: '2025-05-01',
  }));
  assert.equal(mouvement.rangementId, rangement.id);
});

test('mouvements : le stock suit chaque création, modification et suppression', async () => {
  const { id: produitId } = await nouveauProduit(10);
  const entree = ok(await mouvements.creer({ typeMouvement: 'entrée', quantite: 5, produitId }));
  assert.equal(await stock(produitId), 15);
  const sortie = ok(await mouvements.creer({ typeMouvement: 'sortie', quantite: 12, produitId }));
  assert.equal(await stock(produitId), 3);

  assert.equal((await mouvements.creer({ typeMouvement: 'sortie', quantite: 4, produitId })).statut, 409);
  assert.equal((await mouvements.creer({ typeMouvement: 'sortie', quantite: -4, produitId })).statut, 400);
  assert.equal((await mouvements.supprimer(entree.id)).statut, 409);
  assert.equal(await stock(produitId), 3);

  ok(await mouvements.modifier(sortie.id, { quantite: 2 }));
  assert.equal(await stock(produitId), 13);
  const autre = await nouveauProduit(20);
  ok(await mouvements.modifier(sortie.id, { produitId: autre.id }));
  assert.deepEqual([await stock(produitId), await stock(autre.id)], [15, 18]);
  ok(await mouvements.supprimer(sortie.id));
  assert.equal(await stock(autre.id), 20);
});

test('mouvements simultanés : aucune vente au-delà du stock', async () => {
  const { id: produitId } = await nouveauProduit(5);
  const essais = await Promise.all(
    Array.from({ length: 12 }, () => mouvements.creer({ typeMouvement: 'sortie', quantite: 1, produitId })),
  );
  assert.equal(essais.filter((e) => e.statut < 300).length, 5);
  assert.equal(await stock(produitId), 0);
});

test('produits : stock négatif refusé, stock protégé, suppression bloquée si utilisé', async () => {
  const produit = await nouveauProduit(10);
  const { categorieId } = produit;
  const negatif = { nom: 'N', description: 'x', categorieId, stockActuel: -50, seuilAlerte: 5 };
  const refus = await produits.creer(negatif);
  assert.equal(refus.statut, 400);
  assert.equal(refus.corps.errors[0].property, 'stockActuel');

  const modifie = ok(await produits.modifier(produit.id, { nom: 'Eau', stockActuel: 9999 }));
  assert.deepEqual([modifie.nom, modifie.stockActuel], ['Eau', 10]);

  ok(await mouvements.creer({ typeMouvement: 'entrée', quantite: 1, produitId: produit.id }));
  assert.equal((await produits.supprimer(produit.id)).statut, 409);
  const inutilise = await nouveauProduit();
  ok(await produits.supprimer(inutilise.id));
});

test('commandes : la validation met le stock à jour une seule fois', async () => {
  const client = ok(await ressource(admin, 'ServiceCommande', 'client').creer({ nom: 'Client' }));
  const fournisseur = ok(await ressource(admin, 'ServiceCommande', 'fournisseur').creer({ nom: 'Fournisseur' }));
  const produit = await nouveauProduit(10);
  const details = [
    { produitId: produit.id, quantite: 4, prixUnitaire: 1500.5 },
    { produitId: produit.id, quantite: 2, prixUnitaire: 1000 },
  ];

  assert.equal((await commandes.creer({ typeCommande: 'vente', details })).statut, 400);
  const vente = ok(await commandes.creer({ typeCommande: 'vente', clientId: client.id, details }));
  assert.deepEqual([vente.statut, vente.details.length, vente.details[0].prixUnitaire], ['en attente', 2, 1500.5]);
  assert.equal(await stock(produit.id), 10);

  const validations = await Promise.all([1, 2, 3].map(() => commandes.modifier(vente.id, { statut: 'validée' })));
  assert.deepEqual(validations.map((v) => v.statut).sort(), [200, 409, 409]);
  assert.equal(await stock(produit.id), 4);
  assert.equal((await commandes.modifier(vente.id, { statut: 'annulée' })).statut, 409);
  assert.equal((await commandes.supprimer(vente.id)).statut, 409);

  const [mouvement] = ok(await mouvements.lister()).filter((m) => m.commandeId === vente.id);
  assert.equal(mouvement.quantite, 6);
  assert.equal((await mouvements.supprimer(mouvement.id)).statut, 409);

  const achat = ok(await commandes.creer({ typeCommande: 'achat', fournisseurId: fournisseur.id, details }));
  ok(await commandes.modifier(achat.id, { statut: 'validée' }));
  assert.equal(await stock(produit.id), 10);
});

test('commandes : si le stock manque, rien ne change', async () => {
  const client = ok(await ressource(admin, 'ServiceCommande', 'client').creer({ nom: 'Client' }));
  const assez = await nouveauProduit(10);
  const manque = await nouveauProduit(1);
  const vente = ok(await commandes.creer({
    typeCommande: 'vente', clientId: client.id,
    details: [assez, manque].map((p) => ({ produitId: p.id, quantite: 5, prixUnitaire: 1 })),
  }));
  const refus = await commandes.modifier(vente.id, { statut: 'validée' });
  assert.equal(refus.statut, 409);
  assert.match(refus.corps.message, /Stock insuffisant/);
  assert.equal(await stock(assez.id), 10);
  assert.equal(ok(await commandes.lire(vente.id)).statut, 'en attente');
  ok(await commandes.modifier(vente.id, { statut: 'annulée' }));
  ok(await commandes.supprimer(vente.id));
});

test('stock bas : une notification est créée, et l’action est journalisée', async () => {
  const produit = await nouveauProduit(5, 3);
  const { id } = ok(await mouvements.creer({ typeMouvement: 'sortie', quantite: 2, produitId: produit.id }));
  const notifications = ressource(admin, 'ServiceNotif', 'notification');
  const alerte = await attendre(async () =>
    ok(await notifications.lister()).find((n) => n.produitId === produit.id));
  assert.equal(alerte.typeNotification, 'stock_bas');
  assert.equal(ok(await notifications.modifier(alerte.id, { status: 'lu' })).status, 'lu');

  await attendre(async () =>
    ok(await ressource(admin, 'logService', 'log').lister()).some(
      (l) => l.module === 'mouvementsStock' && l.typeAction === 'création' && l.description.endsWith(`n° ${id}`)));
});

test('la quantité est suivie par rangement', async () => {
  const entrepot = ok(await ressource(admin, 'ServiceStock', 'entrepot').creer({ nom: `E ${suffixe}`, adresse: 'x' }));
  const rayon = ok(await ressource(admin, 'ServiceStock', 'rayon').creer({ nom: 'R', entrepotId: entrepot.id }));
  const rangements = ressource(admin, 'ServiceStock', 'rangement');
  const a = ok(await rangements.creer({ nom: 'A', rayonId: rayon.id })).id;
  const b = ok(await rangements.creer({ nom: 'B', rayonId: rayon.id })).id;
  const produitId = (await nouveauProduit(10)).id;
  const transferts = ressource(admin, 'ServiceStock', 'transfert');
  const places = async () =>
    Object.fromEntries(
      ok(await ressource(admin, 'ServiceStock', 'stockRangement').lister())
        .filter((l) => l.produit.id === produitId)
        .map((l) => [{ [a]: 'a', [b]: 'b' }[l.rangement?.id] ?? 'libre', l.quantite]),
    );
  assert.deepEqual(await places(), { libre: 10 });

  ok(await transferts.creer({ produitId, versRangementId: a, quantite: 7 }));
  const entreeB = ok(await mouvements.creer({ produitId, rangementId: b, typeMouvement: 'entrée', quantite: 2 }));
  assert.deepEqual(await places(), { libre: 3, a: 7, b: 2 });

  // Rien ne sort d'un endroit qui n'en a pas assez, même si le stock total suffit
  const sortie = { produitId, typeMouvement: 'sortie' };
  assert.equal((await mouvements.creer({ ...sortie, rangementId: b, quantite: 3 })).statut, 409);
  assert.equal((await mouvements.creer({ ...sortie, quantite: 4 })).statut, 409);
  assert.equal((await transferts.creer({ produitId, deRangementId: a, versRangementId: b, quantite: 8 })).statut, 409);
  assert.equal((await transferts.creer({ produitId, deRangementId: a, versRangementId: a, quantite: 1 })).statut, 400);
  assert.deepEqual(await places(), { libre: 3, a: 7, b: 2 });

  // Deux sorties en même temps du même rangement : une seule passe
  const ensemble = await Promise.all([1, 2].map(() => mouvements.creer({ ...sortie, rangementId: a, quantite: 4 })));
  assert.deepEqual(ensemble.map((r) => r.statut).sort(), [201, 409]);
  ok(await transferts.creer({ produitId, deRangementId: a, versRangementId: b, quantite: 1 }));
  assert.deepEqual(await places(), { libre: 3, a: 2, b: 3 });
  assert.equal(await stock(produitId), 8);

  // Une moitié de transfert ne se supprime pas seule ; une entrée déjà ressortie non plus
  const moitie = ok(await mouvements.lister()).find((m) => m.produitId === produitId && m.transfertId);
  assert.equal((await mouvements.supprimer(moitie.id)).statut, 409);
  ok(await mouvements.creer({ ...sortie, rangementId: b, quantite: 2 }));
  assert.equal((await mouvements.supprimer(entreeB.id)).statut, 409);
  assert.deepEqual(await places(), { libre: 3, a: 2, b: 1 });

  // Une vente vide d'abord le stock non rangé, puis les rangements
  const client = ok(await ressource(admin, 'ServiceCommande', 'client').creer({ nom: 'Client' }));
  const vente = ok(await commandes.creer({
    typeCommande: 'vente', clientId: client.id, details: [{ produitId, quantite: 5, prixUnitaire: 1 }],
  }));
  ok(await commandes.modifier(vente.id, { statut: 'validée' }));
  assert.deepEqual(await places(), { b: 1 });
  assert.equal(await stock(produitId), 1);
});

test('corbeille : un élément supprimé peut être restauré, avec le droit de créer', async () => {
  const corbeille = ressource(admin, 'logService', 'corbeille');
  const restaurer = (id, token = admin) => appel('POST', `gateway/corbeille/${id}/restaurer`, { token });
  const copieDe = (module, id) =>
    attendre(async () => ok(await corbeille.lister()).find((c) => c.typeElement === module && JSON.parse(c.contenu).id === id));

  const { id } = await nouvelleCategorie();
  ok(await categories.supprimer(id));
  const copie = await copieDe('categorie', id);
  const { token } = await compte('curieux', ['read corbeille', 'read categories']);
  assert.equal((await restaurer(copie.id, token)).statut, 403);
  const { id: nouvelle } = ok(await restaurer(copie.id));
  assert.equal(ok(await categories.lire(nouvelle)).nom, `Cat ${suffixe}`);
  assert.equal((await restaurer(copie.id)).statut, 404);

  // Restaurer un mouvement remet aussi le stock
  const produit = await nouveauProduit(10);
  const entree = ok(await mouvements.creer({ produitId: produit.id, typeMouvement: 'entrée', quantite: 5 }));
  ok(await mouvements.supprimer(entree.id));
  assert.equal(await stock(produit.id), 10);
  ok(await restaurer((await copieDe('mouvementsStock', entree.id)).id));
  assert.equal(await stock(produit.id), 15);

  const { user } = await compte('parti', ['read produits']);
  ok(await utilisateurs.supprimer(user.id));
  const copieCompte = await copieDe('utilisateurs', user.id);
  assert.ok(!copieCompte.contenu.includes('password'));
  assert.equal((await restaurer(copieCompte.id)).statut, 400);
});

test('un entrepôt qui a des rayons ne peut pas être supprimé', async () => {
  const entrepots = ressource(admin, 'ServiceStock', 'entrepot');
  const { id } = ok(await entrepots.creer({ nom: `Plein ${suffixe}`, adresse: 'x' }));
  const rayons = ressource(admin, 'ServiceStock', 'rayon');
  const rayon = ok(await rayons.creer({ nom: 'R', entrepotId: id }));
  assert.equal((await entrepots.supprimer(id)).statut, 409);
  ok(await rayons.lire(rayon.id));
  ok(await rayons.supprimer(rayon.id));
  ok(await entrepots.supprimer(id));
});

test('les longues listes se lisent par lots, sans trou ni doublon', async () => {
  const lire = async (avant) =>
    ok(await appel('GET', `gateway?service=ServiceStock&module=mouvementsStock${avant ? `&avant=${avant}` : ''}`, { token: admin }));
  const lot = await lire();
  const milieu = lot[Math.floor(lot.length / 2)].id;
  assert.ok(lot.length <= 1000);
  assert.equal((await lire(milieu))[0].id, lot[Math.floor(lot.length / 2) + 1].id);
  assert.equal((await appel('GET', 'gateway?service=ServiceStock&module=mouvementsStock&avant=x', { token: admin })).statut, 400);
});
