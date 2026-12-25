// Remplit une base de test VIDE avec un petit commerce d'exemple, à travers l'API
import { ADMIN_EMAIL, ADMIN_PASSWORD, API } from './commun.mjs';

export const jour = (d) => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);

export async function creerDonnees() {
  const { token } = await (
    await fetch(`${API}/gateway/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
    })
  ).json();
  const S = 'ServiceCommande';
  const f = async (m, ch, c) => {
    const r = await fetch(`${API}/${ch}`, {
      method: m,
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
      body: JSON.stringify(c),
    });
    const j = await r.json();
    if (!r.ok) throw Error(ch + JSON.stringify(j));
    return j;
  };
  const cr = (s, m, c) => f('POST', `gateway/create?service=${s}&module=${m}`, c),
    mo = (s, m, i, c) => f('PATCH', `gateway/${i}?service=${s}&module=${m}`, c);
  const j = jour;
  const cat = [];
  for (const n of ['Mode', 'Beauté', 'Maison']) cat.push(await cr('ServiceStock', 'categorie', { nom: n }));
  const P = [
    ['Sac bandoulière tressé', 0, 12500, 7000, 40],
    ['Robe longue en wax', 0, 18000, 9500, 25],
    ['Coffret beurre de karité', 1, 6500, 2800, 60],
    ['Brosse lissante', 1, 14900, 8000, 12],
    ['Lampe de chevet en raphia', 2, 22000, 13000, 9],
    ['Foulard en satin', 0, 3500, 1200, 150],
    ['Bouteille isotherme 750 ml', 2, 8900, 4300, 30],
    ['Parfum d’intérieur vanille', 2, 5500, 2400, 0],
  ];
  const pr = [];
  for (const [nom, c, v, a, s] of P)
    pr.push(
      await cr('ServiceStock', 'produit', {
        nom,
        description: c == 1 ? 'Fabriqué à Abidjan, sans parfum ajouté.' : null,
        categorieId: cat[c].id,
        stockActuel: s,
        seuilAlerte: 5,
        prixVente: v,
        prixAchat: a,
        enVente: true,
      }),
    );
  const k1 = await cr(S, 'campagne', {
    nom: 'Live du vendredi soir',
    type: 'live',
    canal: 'tiktok',
    depense: 15000,
    vues: 8200,
    dateDebut: j(6),
  });
  const k2 = await cr(S, 'campagne', {
    nom: 'Vidéo foulards',
    type: 'vidéo',
    canal: 'tiktok',
    depense: 0,
    vues: 23000,
    dateDebut: j(14),
  });
  const k3 = await cr(S, 'campagne', {
    nom: 'Publicité Noël',
    type: 'publicité',
    canal: 'facebook',
    depense: 40000,
    dateDebut: j(10),
    dateFin: j(0),
  });
  const cl = [];
  for (const [n, t] of [
    ['Awa Traoré', '0701020304'],
    ['Koffi Yao', '0502030405'],
    ['Mariam Cissé', '0103040506'],
    ['Jean Kouamé', '0704050607'],
    ['Fatou Bamba', '0705060708'],
  ])
    cl.push(await cr(S, 'client', { nom: n, telephone: t, adresse: 'Cocody, Abidjan', canal: 'tiktok' }));
  let g = 7;
  const h = (n) => (g = (g * 1103515245 + 12345) % 2147483648) % n;
  let v = [];
  for (let i = 0; i < 34; i++) {
    const d = h(29);
    const p = pr[[0, 1, 2, 3, 5, 5, 2, 6][h(8)]];
    const c = ['tiktok', 'tiktok', 'whatsapp', 'magasin', 'site'][h(5)];
    const o = await cr(S, 'commande', {
      typeCommande: 'vente',
      date: j(d),
      clientId: cl[h(5)].id,
      canal: c,
      campagneId: c == 'tiktok' ? (d < 7 ? k1.id : d < 15 ? k2.id : null) : c == 'site' && d < 10 ? k3.id : null,
      fraisLivraison: 1500,
      details: [{ produitId: p.id, quantite: 1 + h(2), prixUnitaire: p.prixVente }],
    });
    try {
      await mo(S, 'commande', o.id, { statut: 'validée' });
      v.push(o);
    } catch (e) {
      console.log(e.message);
    }
  }
  for (const [i, o] of v.entries()) {
    if (i % 4) await cr(S, 'paiement', { commandeId: o.id, montant: o.total, moyen: 'mobile money', reference: 'OM' + o.id });
    if (i % 3 == 0) {
      const l = await cr(S, 'livraison', {
        commandeId: o.id,
        transporteur: 'Moussa, coursier',
        numeroSuivi: '0708091011',
        datePrevue: j(-1),
        cout: 1200,
      });
      await mo(S, 'livraison', l.id, { statut: 'en cours' });
      if (i % 2) await mo(S, 'livraison', l.id, { statut: i == 9 ? 'échouée' : 'livrée' });
    }
  }
  await mo(S, 'commande', v[2].id, { statut: 'retournée' });
  await cr(S, 'interaction', {
    clientId: cl[0].id,
    type: 'message',
    contenu: 'Demande la robe en bleu, taille M.',
    dateRelance: j(0),
  });
  for (const [k, a] of [
    [0, 15000],
    [3, 19900],
  ])
    await mo('ServiceStock', 'produit', pr[k].id, { ancienPrix: a });
  const ca = {};
  for (const n of ['Audio', 'Montres', 'Accessoires']) ca[n] = (await cr('ServiceStock', 'categorie', { nom: n })).id;
  for (const [nom, c, v, an, img] of [
    ['Smartphone Gimbal stabilisateur', 'Accessoires', 42000, 55000, 'prod-gimbal'],
    ['Drone caméra 4K', 'Accessoires', 185000, null, 'prod-drone'],
    ['Chargeur sans fil 3 en 1', 'Accessoires', 21000, 29000, 'prod-charger'],
    ['Enceinte Bluetooth portable', 'Audio', 18500, null, 'prod-speaker'],
    ['Écouteurs sans fil Pro', 'Audio', 24900, 32000, 'prod-earbuds'],
    ['Montre connectée série 9', 'Montres', 59000, null, 'prod-smart-watch'],
  ])
    pr.push(
      await cr('ServiceStock', 'produit', {
        nom,
        description: 'Autonomie longue durée, livré avec son câble et sa boîte.',
        categorieId: ca[c],
        stockActuel: 20,
        seuilAlerte: 3,
        prixVente: v,
        ancienPrix: an,
        prixAchat: v / 2,
        enVente: true,
        imageUrl: `https://photos.exemple.com/${img}.jpg`,
      }),
    );
  const o = await cr(S, 'commande', {
    typeCommande: 'vente',
    clientId: cl[0].id,
    canal: 'site',
    details: [
      { produitId: pr.at(-1).id, quantite: 9, prixUnitaire: 59000 },
      { produitId: pr.at(-2).id, quantite: 8, prixUnitaire: 24900 },
    ],
  });
  await mo(S, 'commande', o.id, { statut: 'validée' });
  return { client: cl[0].id, campagne: k1.id };
}
