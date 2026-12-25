// Une nouvelle boutique, de l'invitation à la première livraison, sur un écran de téléphone Android.
import { ADMIN_EMAIL, ADMIN_PASSWORD, API, bilan, CAPTURES, ecouter, essai, ouvrirNavigateur, U } from './commun.mjs';

const n = Date.now().toString(36);
const NOM = `Chez Awa ${n}`;
const SLUG = `chez-awa-${n}`;
const TELEPHONE = `07${String(Date.now()).slice(-8)}`;
const AMIE = `05${String(Date.now()).slice(-8)}`;
const MOT_DE_PASSE = 'pagne-bleu-9';

const b = await ouvrirNavigateur();
const telephone = { viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'fr-FR' };
const admin = await (await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fr-FR' })).newPage();
const m = await (await b.newContext(telephone)).newPage(); // téléphone de la vendeuse
const c = await (await b.newContext(telephone)).newPage(); // téléphone d'un client
[admin, m, c].forEach(ecouter);
const vu = (x, q = m) => q.getByText(x).filter({ visible: true }).first().waitFor();
const shot = (nom, q = m) => q.screenshot({ path: `${CAPTURES}/${nom}.png`, fullPage: true });
const enregistrer = (q = m) => q.locator('form [type=submit]').click();
const verifierLargeur = async (q = m) => {
  const d = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (d > 0) throw Error(`déborde de ${d} px : ${q.url()}`);
};
/** Une vraie image, fabriquée dans le navigateur, plus grande que ce que l'application envoie */
const photo = async (couleur, l = 2400, h = 1800) => {
  const donnees = await admin.evaluate(
    ([couleur, l, h]) => {
      const t = Object.assign(document.createElement('canvas'), { width: l, height: h });
      const d = t.getContext('2d');
      d.fillStyle = '#f3ede4';
      d.fillRect(0, 0, l, h);
      d.fillStyle = couleur;
      d.beginPath();
      d.arc(l / 2, h / 2, h / 3, 0, 7);
      d.fill();
      return t.toDataURL('image/jpeg').split(',')[1];
    },
    [couleur, l, h],
  );
  return { name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(donnees, 'base64') };
};
let invitation;

await essai(admin, 'super administrateur : inscrire une boutique', async () => {
  await admin.goto(U + '/administration/boutiques');
  await admin.fill('#email', ADMIN_EMAIL);
  await admin.fill('#password', ADMIN_PASSWORD);
  await enregistrer(admin);
  await admin.getByRole('button', { name: 'Inscrire une boutique' }).click();
  await admin.fill('#nom', NOM);
  await admin.fill('#adresse', 'Adjamé, marché Gouro');
  await admin.fill('#responsable', 'Awa Koné');
  await admin.fill('#telephone', TELEPHONE);
  await enregistrer(admin);
  await vu(`Invitation pour « ${NOM} »`, admin);
  const lien = new URL(await admin.getByRole('link', { name: 'Envoyer par WhatsApp' }).getAttribute('href'));
  if (lien.pathname !== `/225${TELEPHONE}`) throw Error(lien.pathname);
  invitation = lien.searchParams.get('text').match(/https?:\S+/)[0];
  await shot('t_boutiques_admin', admin);
});

await essai(m, 'invitation : mauvais numéro refusé, puis informations relues', async () => {
  await m.goto(invitation);
  if ((await m.inputValue('#code')).length !== 8) throw Error('code absent');
  await m.fill('#telephone', '0101010101');
  await enregistrer();
  await vu(/Numéro ou code incorrect/);
  await m.fill('#telephone', TELEPHONE);
  await enregistrer();
  await vu('Vérifiez vos informations');
  if ((await m.inputValue('#adresse')) !== 'Adjamé, marché Gouro') throw Error('adresse');
  await verifierLargeur();
  await shot('t_validation');
});
await essai(m, 'invitation validée : la boutique s’ouvre sans se reconnecter', async () => {
  await m.fill('#password', MOT_DE_PASSE);
  await enregistrer();
  await m.waitForURL(/dashboard/);
  await vu('Bienvenue ! Pour bien commencer');
  await vu(NOM);
  await verifierLargeur();
  await shot('t_accueil_vide');
});
await essai(m, 'ma boutique : couleur, logo, phrase, TikTok', async () => {
  await m.getByRole('link', { name: 'Ma boutique', exact: true }).click();
  await m.waitForURL(/ma-boutique/);
  await m.getByText('Violet', { exact: true }).click();
  await m.fill('#slogan', 'Le pagne qui vous va');
  await m.fill('#tiktok', '@awa.pagnes');
  await m.locator('#logoUrl').setInputFiles(await photo('#6a1b9a', 600, 600));
  await m.getByAltText('Photo choisie').first().waitFor();
  await enregistrer();
  await vu('Enregistré. Votre site est à jour.');
  await verifierLargeur();
  await shot('t_ma_boutique');
});
await essai(m, 'produit : photo, nom, prix, quantité', async () => {
  await m.goto(U + '/dashboard');
  await m.getByRole('link', { name: 'Ajouter un produit', exact: true }).click();
  await m.waitForURL(/Produits\/add/);
  if (await m.locator('#categorieId').isVisible()) throw Error('trop de champs');
  await m.locator('#imageUrl').setInputFiles(await photo('#b03f00'));
  await m.getByAltText('Photo choisie').waitFor();
  const taille = await m.getByAltText('Photo choisie').evaluate((i) => i.decode().then(() => i.naturalWidth));
  if (taille !== 1280) throw Error(`photo non réduite : ${taille}`);
  await m.fill('#nom', 'Pagne wax 6 yards');
  await m.fill('#prixVente', '15000');
  await m.fill('#stockActuel', '4');
  await shot('t_produit');
  await enregistrer();
  await m.waitForURL(/Stock\/Produits$/);
  await vu('Pagne wax 6 yards');
  await m.locator('td.titre-fiche img').first().evaluate((i) => i.decode());
  await verifierLargeur();
  await shot('t_produits');
});
await essai(c, 'client : le site montre la boutique et son produit', async () => {
  await c.goto(`${U}/boutique/${SLUG}`);
  await vu('Le pagne qui vous va', c);
  await vu('Pagne wax 6 yards', c);
  if ((await c.title()) !== NOM) throw Error(await c.title());
  const fond = await c.locator('.b-bouton').first().evaluate((e) => getComputedStyle(e).backgroundColor);
  if (fond !== 'rgb(106, 27, 154)') throw Error(fond);
  await c.waitForTimeout(400);
  await verifierLargeur(c);
  await shot('t_site', c);
});
await essai(c, 'client : panier séparé et commande', async () => {
  await c.getByLabel('Ajouter Pagne wax 6 yards au panier').first().click();
  await c.goto(U + '/boutique');
  await c.waitForURL(/boutique\/principale/);
  await c.getByLabel('Panier, 0 article').waitFor();
  await c.goto(`${U}/boutique/${SLUG}/panier`);
  await c.getByRole('link', { name: 'Passer commande' }).click();
  await c.fill('[name=nom]', 'Mariam');
  await c.fill('[name=telephone]', '0102030405');
  await c.fill('[name=adresse]', 'Cocody, Angré');
  await c.getByRole('button', { name: /^Commander/ }).click();
  await c.waitForURL(new RegExp(`${SLUG}/suivi/`));
  await vu('Commande reçue', c);
});
await essai(m, 'commande du site : valider puis livrer depuis la fiche', async () => {
  await m.goto(U + '/dashboard');
  await m.getByRole('link', { name: 'Commandes à traiter' }).click();
  await m.getByRole('link', { name: /Mariam/ }).waitFor();
  await verifierLargeur();
  await shot('t_commandes');
  await m.getByRole('link', { name: /Mariam/ }).click();
  await m.getByRole('button', { name: 'Valider' }).click();
  await m.locator('.modal-footer .btn-danger').click();
  await m.getByRole('button', { name: 'En route' }).click();
  await m.getByRole('button', { name: 'Livrée' }).click();
  await m.locator('.liste-fiche .label-success').waitFor();
  if ((await m.getByRole('link', { name: 'Appeler' }).getAttribute('href')) !== 'tel:0102030405') throw Error('téléphone');
  await verifierLargeur();
  await shot('t_commande');
});
await essai(m, 'nouvelle vente à un nouveau client', async () => {
  await m.goto(U + '/commandes/commandes/add');
  await m.locator('select[aria-label=Produit] option', { hasText: 'Pagne' }).waitFor({ state: 'attached' });
  await m.selectOption('#tiers', { label: '+ Nouveau client' });
  await m.fill('#nom', 'Fatou');
  await m.fill('#telephone', '0506070809');
  await m.selectOption('select[aria-label=Produit]', { label: 'Pagne wax 6 yards' });
  await verifierLargeur();
  await shot('t_vente');
  await enregistrer();
  await m.waitForURL(/commandes\/commandes$/);
  await m.getByRole('link', { name: /Fatou/ }).waitFor();
});
await essai(m, 'chaque écran de « Plus » s’ouvre et tient dans l’écran', async () => {
  await m.goto(U + '/plus');
  await m.locator('.menu-plus').getByText('Corbeille').waitFor();
  await shot('t_plus');
  const liens = await m.locator('.menu-plus a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  if (liens.includes('/administration/boutiques')) throw Error('gestion des boutiques visible');
  for (const lien of liens.filter((l) => !l.startsWith('/boutique'))) {
    await m.goto(U + lien);
    await m.waitForLoadState('networkidle');
    if (await m.locator('.alert-danger').count()) throw Error(`${lien} : ${await m.locator('.alert-danger').first().innerText()}`);
    await verifierLargeur();
    if (await m.locator(`a[href="${lien}/add"]`).count()) {
      await m.goto(`${U}${lien}/add`);
      await m.locator('form').waitFor();
      await verifierLargeur();
    }
  }
});
await essai(m, 'une autre boutique est invisible, même en tapant l’adresse', async () => {
  await m.goto(U + '/administration/boutiques');
  await m.locator('.alert-danger').waitFor();
});
await essai(m, 'application installable et page sans réseau', async () => {
  await m.goto(U + '/dashboard');
  const manifeste = await m.evaluate(() => fetch(document.querySelector('link[rel=manifest]').href).then((r) => r.json()));
  for (const { src } of manifeste.icons) if (!(await m.request.get(U + src)).ok()) throw Error(src);
  await m.evaluate(() => navigator.serviceWorker.ready);
  await m.context().setOffline(true);
  await m.goto(U + '/crm/clients').catch(() => {});
  await vu('Pas de connexion Internet');
  await shot('t_hors_ligne');
  await m.context().setOffline(false);
});
await essai(c, 'une amie demande une boutique, le super administrateur accepte', async () => {
  await c.goto(U + '/auth/login');
  await c.getByRole('link', { name: 'Demander une boutique' }).click();
  await c.fill('#nom', `Bijoux ${n}`);
  await c.fill('#responsable', 'Sali Traoré');
  await c.fill('#telephone', AMIE);
  await c.fill('#message', 'Des bijoux faits main');
  await verifierLargeur(c);
  await shot('t_demande', c);
  await enregistrer(c);
  await vu(/Votre demande est envoyée/, c);
  await admin.goto(U + '/administration/boutiques');
  const carte = admin.locator('article', { hasText: `Bijoux ${n}` });
  await carte.getByText('Des bijoux faits main').waitFor();
  await shot('t_demande_admin', admin);
  await carte.getByRole('button', { name: 'Accepter' }).click();
  await vu(`Invitation pour « Bijoux ${n} »`, admin);
});
await essai(admin, 'suspendre ferme le site et la connexion, puis rouvrir', async () => {
  await admin.locator('article', { hasText: NOM }).getByRole('button', { name: 'Suspendre' }).click();
  await admin.locator('.modal-footer .btn-danger').click();
  await admin.locator('article', { hasText: NOM }).getByText('Suspendue').waitFor();
  if ((await c.goto(`${U}/boutique/${SLUG}`)).status() !== 404) throw Error('site encore ouvert');
  await m.goto(U + '/crm/clients');
  await m.waitForURL(/auth\/login/);
  await admin.locator('article', { hasText: NOM }).getByRole('button', { name: 'Rouvrir' }).click();
  await admin.locator('article', { hasText: NOM }).getByRole('button', { name: 'Suspendre' }).waitFor();
  await m.fill('#email', TELEPHONE);
  await m.fill('#password', MOT_DE_PASSE);
  await shot('t_connexion');
  await enregistrer();
  await m.waitForURL(/dashboard/);
  await m.getByRole('link', { name: 'Nouvelle vente' }).waitFor();
});
await essai(m, 'les adresses réservées aux services restent fermées', async () => {
  for (const chemin of ['interne/appel', 'discovery/register', 'boutique/%2e%2e%2finterne/appel'])
    if ((await m.request.post(`${U}/passerelle/${chemin}`, { data: {} })).status() !== 404) throw Error(chemin);
  if (!(await m.request.get(`${API}/boutique`)).ok()) throw Error('gateway');
});
bilan();
await b.close();
