// Écrans de gestion : connexion, stock, commandes, droits. Crée ses propres données.
import { ADMIN_EMAIL, ADMIN_PASSWORD, bilan, CAPTURES, ecouter, essai, ouvrirNavigateur, U } from './commun.mjs';

const b = await ouvrirNavigateur();
const p = await (await b.newContext({ viewport: { width: 1280, height: 800 }, locale: 'fr-FR' })).newPage();
ecouter(p);
const t = (nom, faire) => essai(p, nom, faire);
const vu = (x) => p.getByText(x).first().waitFor();
const shot = (n) => p.screenshot({ path: `${CAPTURES}/${n}.png` });
const n = Date.now().toString(36);
await t('sans session -> login', async () => {
  await p.goto(U + '/Stock/Produits');
  await p.waitForURL(/auth\/login/);
  await shot('login');
});
await t('mauvais mot de passe', async () => {
  await p.fill('#email', ADMIN_EMAIL);
  await p.fill('#password', 'faux-mot');
  await p.click('button[type=submit]');
  await vu('Email ou mot de passe incorrect.');
});
await t('connexion et retour', async () => {
  await p.fill('#password', ADMIN_PASSWORD);
  await p.click('button[type=submit]');
  await p.waitForURL(/Stock\/Produits$/);
  await p.locator('tbody tr').first().waitFor();
  await shot('produits');
});
await t('tableau de bord', async () => {
  await p.goto(U + '/dashboard');
  await vu('Produits à réapprovisionner');
  await p.waitForTimeout(800);
  await shot('dashboard');
});
const ajout = async (cle, vals) => {
  await p.goto(`${U}/${cle}/add`);
  for (const [k, v] of Object.entries(vals)) {
    const el = p.locator('#' + k);
    if ((await el.evaluate((e) => e.tagName)) == 'SELECT') {
      await p.locator(`#${k} option`, { hasText: v }).first().waitFor({ state: 'attached' });
      await el.selectOption({ label: v });
    } else await el.fill(v);
  }
  await p.click('.box-footer button[type=submit]');
  await p.waitForURL(U + '/' + cle);
};
const cherche = async (q) => {
  await p.fill('input[type=search]', q);
  await p.waitForTimeout(150);
  return p.locator('tbody tr');
};
await t('categorie', () => ajout('Stock/categories_produits', { nom: 'Cat' + n, description: 'd' }));
await t('sous-categorie', () => ajout('Stock/categories_produits', { nom: 'Sous' + n, parentId: 'Cat' + n }));
await t('produit', () =>
  ajout('Stock/Produits', { nom: 'Prod' + n, categorieId: 'Cat' + n, stockActuel: '10', seuilAlerte: '3' }),
);
await t('entrepot', () => ajout('Stock/entrepots', { nom: 'Ent' + n, adresse: 'Abidjan' }));
await t('rayon', () => ajout('Stock/rayons', { nom: 'Ray' + n, entrepotId: 'Ent' + n }));
await t('rangement', () => ajout('Stock/rangements', { nom: 'Ran' + n, rayonId: 'Ray' + n }));
await t('mouvement', () =>
  ajout('Stock/mouvements_stock', {
    typeMouvement: 'Entrée',
    produitId: 'Prod' + n,
    quantite: '5',
    rangementId: 'Ray' + n + ' / Ran' + n,
  }),
);
await t('stock = 15', async () => {
  await p.goto(U + '/Stock/Produits');
  await cherche('Prod' + n);
  await vu('Prod' + n);
  const l = await cherche('Prod' + n);
  if (!(await l.first().innerText()).includes('15')) throw Error(await l.first().innerText());
});
await t('modifier produit', async () => {
  await p.getByLabel('Modifier').first().click();
  await p.waitForURL(/update/);
  await p.fill('#nom', 'Prod' + n + 'b');
  await p.click('.box-footer button[type=submit]');
  await p.waitForURL(U + '/Stock/Produits');
  await cherche('Prod' + n);
  await vu('Prod' + n + 'b');
});
await t('transfert + stock par rangement', async () => {
  await p.goto(U + '/Stock/stock_par_rangement');
  await cherche('Prod' + n);
  await vu('Prod' + n);
  await p.getByText('Transférer').click();
  await p.waitForURL(/add/);
  await p.locator('#versRangementId option', { hasText: 'Ray' + n + ' / Ran' + n }).waitFor({ state: 'attached' });
  await p.locator('#produitId').selectOption({ label: 'Prod' + n + 'b' });
  await p.locator('#versRangementId').selectOption({ label: 'Ray' + n + ' / Ran' + n });
  await p.fill('#quantite', '4');
  await shot('transfert');
  await p.click('.box-footer button[type=submit]');
  await p.waitForURL(/stock_par_rangement$/);
  await cherche('Prod' + n);
  await vu('Prod' + n);
  const x = await p.locator('tbody').innerText();
  if (!/9/.test(x) || !/6/.test(x)) throw Error(x);
  await shot('parrangement');
});
for (const f of ['CSV', 'PDF'])
  await t('export ' + f, async () => {
    const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: f }).click()]);
    console.log('     ', d.suggestedFilename());
    await d.saveAs(CAPTURES + '/exp.' + f.toLowerCase());
  });
await t('client', () => ajout('crm/clients', { nom: 'Cli' + n }));
await t('fournisseur', () => ajout('commandes/fournisseurs', { nom: 'Fou' + n, contact: '01' }));
await t('commande vente 2 lignes', async () => {
  await p.goto(U + '/commandes/commandes/add');
  await p.locator('#tiers option', { hasText: 'Cli' + n }).waitFor({ state: 'attached' });
  await p.locator('#tiers').selectOption({ label: 'Cli' + n });
  await p.getByText('Ajouter une ligne').click();
  for (const i of [0, 1]) {
    await p
      .locator('select[aria-label=Produit]')
      .nth(i)
      .selectOption({ label: 'Prod' + n + 'b' });
    await p.getByLabel('Quantité').nth(i).fill('7');
    await p.getByLabel('Prix unitaire').nth(i).fill('1250.5');
  }
  await shot('commande');
  await p.click('.box-footer button[type=submit]');
  await p.waitForURL(U + '/commandes/commandes');
});
await t('valider commande', async () => {
  await cherche('Cli' + n);
  await p.getByRole('button', { name: 'Valider' }).click();
  await shot('confirmation');
  await p.locator('.modal-footer .btn-danger').click();
  await p.locator('tr', { hasText: 'validée' }).first().waitFor();
  if (
    await p
      .locator('tr', { hasText: 'Cli' + n })
      .getByLabel('Modifier')
      .count()
  )
    throw Error('encore modifiable');
});
await t('stock 1 rouge + notification', async () => {
  await p.goto(U + '/notification/notification');
  await vu(new RegExp('Prod' + n));
  await cherche('Prod' + n);
  await p.getByLabel('Marquer comme lu').first().click();
  await p
    .locator('tr', { hasText: 'Prod' + n })
    .locator('.label-default')
    .waitFor();
});
await t('vente refusée : stock insuffisant', async () => {
  await ajoutCmd();
  await cherche('Cli' + n + ' ');
  await p.getByRole('button', { name: 'Valider' }).first().click();
  await p.locator('.modal-footer .btn-danger').click();
  await vu(/Stock insuffisant/);
  await shot('refus');
});
async function ajoutCmd() {
  await p.goto(U + '/commandes/commandes/add');
  await p.locator('#tiers option', { hasText: 'Cli' + n }).waitFor({ state: 'attached' });
  await p.locator('#tiers').selectOption({ label: 'Cli' + n });
  await p.locator('select[aria-label=Produit]').selectOption({ label: 'Prod' + n + 'b' });
  await p.getByLabel('Quantité').fill('99');
  await p.getByLabel('Prix unitaire').fill('1');
  await p.click('.box-footer button[type=submit]');
  await p.waitForURL(U + '/commandes/commandes');
}
await t('modifier puis annuler commande', async () => {
  await p
    .locator('tr', { hasText: 'Cli' + n })
    .getByLabel('Modifier')
    .first()
    .click();
  await p.waitForURL(/update/);
  await p.getByLabel('Quantité').fill('98');
  await p.click('.box-footer button[type=submit]');
  await p.waitForURL(U + '/commandes/commandes');
  await p.getByRole('button', { name: 'Annuler la commande' }).first().click();
  await p.locator('.modal-footer .btn-danger').click();
  await vu('annulée');
});
await t('details commandes', async () => {
  await p.goto(U + '/commandes/details_commandes');
  await cherche('Prod' + n);
  await vu('Prod' + n + 'b');
});
await t('supprimer client utilisé -> message', async () => {
  await p.goto(U + '/crm/clients');
  await cherche('Cli' + n);
  await vu('Cli' + n);
  await p.getByLabel('Supprimer').first().click();
  await p.locator('.modal-footer .btn-danger').click();
  await p.locator('.alert-danger').waitFor();
  console.log('     message :', await p.locator('.alert-danger').innerText());
});
await t('supprimer sous-categorie', async () => {
  await p.goto(U + '/Stock/categories_produits');
  await cherche('Sous' + n);
  await vu('Sous' + n);
  await p.getByLabel('Supprimer').first().click();
  await p.locator('.modal-footer .btn-danger').click();
  await vu('Aucun résultat');
});
await t('role + permissions', async () => {
  await ajout('administration/role', { nom: 'Rol' + n });
  await cherche('Rol' + n);
  await p.getByLabel('Modifier').first().click();
  await p.getByLabel('Lire produits').check();
  await p.getByText('Enregistrer les permissions').click();
  await vu('Permissions enregistrées.');
  await shot('role');
});
await t('utilisateur', () =>
  ajout('administration/users', { name: 'Usr' + n, email: `u${n}@exemple.com`, password: 'motdepasse9', roleId: 'Rol' + n }),
);
await t('ressource', () => ajout('administration/ressource', { nom: 'res' + n, serviceName: 'ServiceStock' }));
for (const c of ['administration/permission', 'logs/userLogs', 'logs/corbeille', 'logs/journals'])
  await t(c, async () => {
    await p.goto(U + '/' + c);
    await p.waitForFunction(() => {
      const x = document.querySelector('tbody');
      return x && !x.innerText.includes('Chargement');
    });
    await shot(c.replace('/', '_'));
  });
for (const c of ['Stock/Produits', 'commandes/commandes', 'administration/role', 'Stock/mouvements_stock'])
  await t('fiche ' + c, async () => {
    await p.goto(U + '/' + c);
    await p.getByLabel('Voir').first().click();
    await p.waitForURL(/show/);
    await p.locator('dl').waitFor();
    await shot('fiche_' + c.replace('/', '_'));
  });
await t('page inconnue 404', async () => {
  const r = await p.goto(U + '/Stock/rien');
  if (r.status() != 404) throw Error(r.status());
});
await t('deconnexion + utilisateur limité', async () => {
  await p.goto(U + '/dashboard');
  await p.getByText('Se déconnecter').click();
  await p.waitForURL(/login/);
  await p.fill('#email', `u${n}@exemple.com`);
  await p.fill('#password', 'motdepasse9');
  await p.click('button[type=submit]');
  await p.waitForURL(/dashboard/);
  await p.waitForTimeout(800);
  await shot('limite');
  await p.goto(U + '/crm/clients');
  await p.locator('.alert-danger').waitFor();
});
await t('inscription', async () => {
  await p.context().clearCookies();
  await p.goto(U + '/auth/register');
  await p.fill('#name', 'Ins' + n);
  await p.fill('#email', `i${n}@exemple.com`);
  await p.fill('#password', 'motdepasse9');
  await p.click('button[type=submit]');
  await vu(/Votre compte est créé/);
});
await t('mobile', async () => {
  await p.goto(U + '/auth/login?callbackUrl=https://mechant.exemple//x.com/a');
  await p.setViewportSize({ width: 390, height: 800 });
  await p.fill('#email', ADMIN_EMAIL);
  await p.fill('#password', ADMIN_PASSWORD);
  await p.click('button[type=submit]');
  await p.waitForURL(/dashboard/);
  await p.waitForTimeout(800);
  await shot('mobile');
  await p.locator('.sidebar-toggle').click();
  await p.waitForTimeout(500);
  await shot('mobile_menu');
  if (!(await p.locator('.sidebar-menu').isVisible())) throw Error('menu');
});
bilan();
await b.close();
