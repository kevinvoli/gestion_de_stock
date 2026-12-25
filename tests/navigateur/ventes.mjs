// Boutique des clients, ventes, livraisons, CRM et indicateurs. À lancer sur une base de test vide.
import { ADMIN_EMAIL, ADMIN_PASSWORD, bilan, CAPTURES, ecouter, essai, ouvrirNavigateur, U } from './commun.mjs';
import { creerDonnees, jour } from './donnees.mjs';

const PHOTO =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#ddd"/><circle cx="5" cy="5" r="3" fill="#555"/></svg>';
const { client, campagne } = await creerDonnees();
const b = await ouvrirNavigateur();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fr-FR' });
const p = await ctx.newPage();
ecouter(p);
const t = (nom, faire) => essai(p, nom, faire);
const vu = (x, q = p) => q.getByText(x).filter({ visible: true }).first().waitFor();
const shot = (n, q = p) => q.screenshot({ path: `${CAPTURES}/${n}.png`, fullPage: true });
// client
const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' });
const m = await c2.newPage();
ecouter(m);
let suivi;
const photos = (c) => c.route('https://photos.exemple.com/**', (r) => r.fulfill({ contentType: 'image/svg+xml', body: PHOTO }));
await photos(c2);
await photos(ctx);
const large = (q) =>
  q
    .evaluate(() => document.documentElement.scrollWidth - innerWidth)
    .then((d) => {
      if (d > 0) throw Error('déborde de ' + d);
    });
const art = () => m.locator('main article');
await t('accueil sans compte, lien campagne', async () => {
  await m.goto(`${U}/boutique?campagne=${campagne}`);
  await vu('Meilleures ventes', m);
  await vu('Nouveautés', m);
  await m.waitForTimeout(400);
  await large(m);
  await shot('b_mobile', m);
});
await t('épuisé en dernier, catégorie, recherche sans accent', async () => {
  await m.goto(U + '/boutique/principale/produits');
  await vu('Épuisé', m);
  if (!(await art().last().innerText()).includes('Épuisé')) throw Error('ordre');
  await large(m);
  await shot('b_produits_mobile', m);
  await m.getByRole('navigation', { name: 'Catégories' }).getByRole('link', { name: 'Beauté' }).click();
  await m.waitForFunction(() => document.querySelectorAll('main article').length == 2);
  await m.fill('input[type=search]', 'karite');
  await m.keyboard.press('Enter');
  await vu('« karite »', m);
  if ((await art().count()) != 1) throw Error('recherche');
});
await t('filtres et tri', async () => {
  await m.goto(U + '/boutique/principale/produits');
  await art().first().waitFor();
  await m.getByRole('button', { name: 'Filtres' }).click();
  await m.getByLabel('Prix maximum').fill('6000');
  if ((await art().count()) != 2) throw Error('prix ' + (await art().count()));
  await m.getByLabel('En stock seulement').check();
  if ((await art().count()) != 1) throw Error('stock');
  await shot('b_filtres_mobile', m);
  await m.getByText('Effacer les filtres').click();
  await m.getByLabel('Trier par').selectOption('Prix croissant');
  if (!(await art().first().innerText()).includes('Foulard')) throw Error('tri');
});
await t('promotions et favoris', async () => {
  await m.goto(U + '/boutique/principale/produits?promotions=1');
  await art().first().waitFor();
  if ((await art().count()) != 5) throw Error('promos ' + (await art().count()));
  await vu('−24 %', m);
  await m.getByLabel(/Garder Écouteurs/).click();
  await m.getByLabel('Favoris, 1').click();
  await vu('Vos favoris', m);
  if ((await art().count()) != 1) throw Error('favoris');
  await m.reload();
  await vu('Écouteurs sans fil Pro', m);
});
await t('fiche produit', async () => {
  await m.locator('main article a').first().click();
  await m.waitForURL(/produits\/\d+/);
  await vu('Vous aimerez aussi', m);
  await large(m);
  await shot('b_fiche_mobile', m);
  await m.goto(U + '/boutique/principale/produits/999999');
  await vu('Produit introuvable', m);
});
await t('ajout au panier gardé après rechargement', async () => {
  await m.goto(U + '/boutique/principale/produits?q=foulard');
  await m.getByLabel('Ajouter Foulard en satin au panier').click();
  await m.getByLabel('Ajouter un Foulard en satin').click();
  await m.goto(U + '/boutique/principale/panier');
  await vu('Votre panier', m);
  const x = await m.locator('.b-total').innerText();
  if (!x.replace(/\s/g, '').includes('7000')) throw Error(x);
  await large(m);
  await shot('b_panier', m);
});
await t('téléphone refusé puis commande', async () => {
  await m.getByRole('link', { name: 'Passer commande' }).click();
  await m.fill('[name=nom]', 'Aïcha');
  await m.fill('[name=telephone]', '12');
  await m.fill('[name=adresse]', 'Yopougon, près de la pharmacie');
  await m.getByRole('button', { name: /^Commander/ }).click();
  await vu('numéro de téléphone invalide', m);
  await large(m);
  await shot('b_commande', m);
  await m.fill('[name=telephone]', '07 99 88 77 66');
  await m.getByRole('button', { name: /^Commander/ }).click();
  await m.waitForURL(/suivi\//);
  await vu('Commande reçue', m);
  await large(m);
  await shot('b_suivi', m);
  suivi = m.url();
});
await t('panier vidé, code inconnu, code collé', async () => {
  await m.goto(U + '/boutique/principale/panier');
  await vu('Votre panier est vide', m);
  await m.goto(U + '/boutique/principale/suivi/AAAAAAAAAAAA');
  await vu('Commande introuvable', m);
  await m.goto(U + '/boutique/principale/suivi');
  await m.fill('[name=code]', 'abc');
  await m.getByRole('button', { name: 'Suivre' }).click();
  await vu('12 caractères', m);
  await m.fill('[name=code]', suivi);
  await m.getByRole('button', { name: 'Suivre' }).click();
  await vu('Commande reçue', m);
});
// magasin
await t('connexion', async () => {
  await p.goto(U + '/dashboard');
  await p.fill('#email', ADMIN_EMAIL);
  await p.fill('#password', ADMIN_PASSWORD);
  await p.click('button[type=submit]');
  await p.waitForURL(/dashboard/);
  await vu('Clients à recontacter');
  await p.waitForTimeout(700);
  await shot('n_dashboard');
});
await t('commande du site : valider, payer, livrer', async () => {
  await p.goto(U + '/commandes/commandes');
  const l = p.locator('tr', { hasText: 'Aïcha' });
  await l.waitFor();
  await shot('n_commandes');
  await l.getByLabel('Valider').click();
  await p.locator('.modal-footer .btn-danger').click();
  await p.locator('tr', { hasText: 'Aïcha' }).getByText('validée').waitFor();
  await p.locator('tr', { hasText: 'Aïcha' }).getByLabel('Voir').click();
  await p.getByText('Enregistrer un paiement').click();
  await p.waitForURL(/paiements\/add/);
  if ((await p.inputValue('#montant')) != '7000') throw Error('montant ' + (await p.inputValue('#montant')));
  await p.waitForFunction(() => document.querySelector('#commandeId')?.selectedOptions[0]?.text.includes('Aïcha'));
  await p.selectOption('#moyen', 'mobile money');
  await shot('n_paiement');
  await p.click('.box-footer button[type=submit]');
  await p.waitForURL(/commandes\/show/);
  await vu(/7.000 FCFA, mobile money/);
  await shot('n_fiche_commande');
});
await t('facture PDF', async () => {
  const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Facture' }).click()]);
  await d.saveAs(CAPTURES + '/facture.pdf');
});
await t('livraison : transporteur puis en route, livrée', async () => {
  await p.locator('ul a[href*="livraisons/show"]').click();
  await p.waitForURL(/livraisons\/show/);
  await p.locator('.box-footer .btn-primary').click();
  await p.fill('#transporteur', 'Moto express');
  await p.fill('#numeroSuivi', '0708');
  await p.fill('#datePrevue', jour(-5));
  await p.click('.box-footer button[type=submit]');
  await p.waitForURL(U + '/commandes/livraisons');
  await shot('n_livraisons');
  await p.locator('tr', { hasText: 'Aïcha' }).getByLabel('En route').click();
  await p.locator('tr', { hasText: 'Aïcha' }).getByText('en cours').waitFor();
  await p.locator('tr', { hasText: 'Aïcha' }).getByLabel('Livrée').click();
  await p.locator('tr', { hasText: 'Aïcha' }).getByText('livrée', { exact: true }).waitFor();
});
await t('le client voit la livraison', async () => {
  await m.goto(suivi);
  await vu('Livrée', m);
  await vu('Moto express : 0708', m);
  await shot('b_suivi_livre', m);
});
await t('nouvelle commande : prix proposé, canal, campagne, remise', async () => {
  await p.goto(U + '/commandes/commandes/add');
  await p.locator('#tiers option', { hasText: 'Awa' }).waitFor({ state: 'attached' });
  await p.selectOption('#tiers', { label: 'Awa Traoré' });
  await p.selectOption('#canal', 'tiktok');
  await p.selectOption('#campagneId', { label: 'Live du vendredi soir' });
  await p.selectOption('select[aria-label=Produit]', { label: 'Robe longue en wax' });
  if ((await p.getByLabel('Prix unitaire').inputValue()) != '18000') throw Error('prix');
  await p.fill('#remise', '1000');
  await p.fill('#fraisLivraison', '1500');
  await vu(/18.500 FCFA/);
  await shot('n_form_commande');
  await p.click('.box-footer button[type=submit]');
  await p.waitForURL(U + '/commandes/commandes');
});
await t('fiche client, échange et relance', async () => {
  await p.goto(`${U}/crm/clients/show/${client}`);
  await vu('Derniers échanges');
  await vu('Total des achats');
  await shot('n_client');
  await p.getByText('Noter un échange').click();
  await p.waitForURL(/echanges\/add/);
  await p.selectOption('#type', 'appel');
  await p.fill('#contenu', 'Rappeler pour la taille');
  await p.fill('#dateRelance', jour(0));
  await p.click('.box-footer button[type=submit]');
  await p.waitForURL(/clients\/show/);
  await p.goto(U + '/crm/echanges');
  await p.locator('tr', { hasText: 'Rappeler pour la taille' }).getByLabel('Relance faite').click();
  await p.locator('tr', { hasText: 'Rappeler pour la taille' }).getByText('(faite)').waitFor();
  await shot('n_echanges');
});
await t('campagnes et lien', async () => {
  await p.goto(U + '/crm/campagnes');
  await vu('Vidéo foulards');
  await shot('n_campagnes');
  await p.goto(`${U}/crm/campagnes/show/${campagne}`);
  const v = await p.inputValue('#lien');
  if (v != `${U}/boutique/principale?campagne=${campagne}`) throw Error(v);
});
await t('produit : cocher en vente', async () => {
  await p.goto(U + '/Stock/Produits');
  await p.locator('tr', { hasText: 'Foulard' }).getByLabel('Modifier').click();
  await p.waitForURL(/update/);
  if (!(await p.isChecked('#enVente'))) throw Error('non coché');
  await shot('n_produit');
  await p.uncheck('#enVente');
  await p.click('.box-footer button[type=submit]');
  await p.waitForURL(U + '/Stock/Produits');
  if (await p.locator('tr', { hasText: 'Foulard' }).getByText('En vente').count()) throw Error('reste en vente');
});
await t('indicateurs', async () => {
  await p.goto(U + '/indicateurs');
  await vu('Lives et campagnes');
  await p.locator('.graphique-colonne').nth(20).hover();
  await shot('n_indicateurs');
  await p.getByRole('button', { name: '7 jours' }).click();
  await p.waitForFunction(() => document.querySelector('.graphique').querySelectorAll('.graphique-colonne').length == 7);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(400);
  await shot('n_ind_mobile');
});
await t('boutique grand écran', async () => {
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.goto(U + '/boutique');
  await vu('Nouveautés');
  await p.waitForTimeout(400);
  await large(p);
  await shot('b_large');
  await p.goto(U + '/boutique/principale/produits');
  await vu('Filtres');
  await shot('b_produits');
  await p.goto(U + '/boutique/principale/produits?promotions=1');
  await vu('−24 %');
  await shot('b_promos');
  await p.locator('main article a').first().click();
  await vu('Vous aimerez aussi');
  await shot('b_fiche');
  await p.getByRole('button', { name: 'Ajouter au panier' }).click();
  await vu('Ajouté à votre panier.');
  await p.getByRole('button', { name: 'Voir le panier' }).click();
  await vu('Récapitulatif');
  await shot('b_panier_large');
  await p.getByRole('link', { name: 'Passer commande' }).click();
  await vu('Vous livrer');
  await shot('b_commande_large');
  await p.goto(suivi);
  await vu('Gardez ce lien').catch(() => {});
  await shot('b_suivi_large');
});
for (const w of [768, 1024])
  await t('largeur ' + w, async () => {
    await p.setViewportSize({ width: w, height: 900 });
    for (const c of ['', '/produits', '/panier']) {
      await p.goto(U + '/boutique/principale' + c);
      await p.waitForTimeout(500);
      await large(p);
      await shot(`b_${w}${c.replace('/', '_')}`);
    }
  });
bilan();
await b.close();
