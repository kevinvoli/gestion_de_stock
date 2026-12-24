import type { Commandes } from './entities/commande.entity';

/** MySQL renvoie les décimaux sous forme de texte */
export const decimal = {
  to: (valeur: number) => valeur,
  from: (valeur: string | null) => (valeur === null ? null : Number(valeur)),
};

/** Évite les restes comme 0,30000000000000004 */
export const arrondir = (montant: number) => Math.round(montant * 100) / 100;

/** Ce que la commande coûte au client (ou au magasin pour un achat), ce qui est payé et ce qui reste. */
export function montants({ details, remise, fraisLivraison, paiements, statut }: Commandes) {
  const articles = details.reduce((somme, d) => somme + d.quantite * d.prixUnitaire, 0);
  const total = arrondir(articles - remise + fraisLivraison);
  const paye = arrondir(
    paiements.reduce((somme, p) => somme + (p.type === 'remboursement' ? -p.montant : p.montant), 0),
  );
  // Rien n'est dû sur une commande annulée ou retournée : le reste négatif est à rembourser
  const du = statut === 'annulée' || statut === 'retournée' ? 0 : total;
  return { total, paye, reste: arrondir(du - paye) };
}
