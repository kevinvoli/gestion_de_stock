import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { dansMaBoutique } from 'src/database/boutiques';
import { arrondir } from 'src/commandes/montants';
import { lireProduits } from 'src/commandes/produits';

/**
 * Une ligne par vente validée : montant hors livraison, coût d'achat connu et montant de ces mêmes lignes.
 * La remise est répartie entre les lignes selon leur prix.
 */
const ventesValidees = () => `
  SELECT c.id, c.date, c.created_at, c.canal, c.campagne_id, c.client_id, c.frais_livraison,
    SUM(d.quantite * d.prix_unitaire) - c.remise AS montant,
    SUM(d.quantite * d.cout_unitaire) AS cout,
    SUM(IF(d.cout_unitaire IS NULL, 0, d.quantite * d.prix_unitaire))
      * (1 - c.remise / NULLIF(SUM(d.quantite * d.prix_unitaire), 0)) AS montant_au_cout_connu
  FROM commandes c JOIN details_commandes d ON d.commande_id = c.id
  WHERE ${dansMaBoutique('c')} AND c.type_commande = 'vente' AND c.statut = 'validée'
  GROUP BY c.id`;

const JOURS_REAPPROVISIONNEMENT = 14;
const TAILLE_CLASSEMENT = 10;

type Ligne = Record<string, any>;

const nombre = (valeur: unknown) => arrondir(Number(valeur ?? 0));
/** `null` quand la division n'a pas de sens : l'écran affiche « – » plutôt qu'un faux zéro. */
const rapport = (haut: number, bas: number) => (bas > 0 ? haut / bas : null);

function jourLocal(date: Date) {
  const deux = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${deux(date.getMonth() + 1)}-${deux(date.getDate())}`;
}

function decaler(date: Date, jours: number) {
  const resultat = new Date(date);
  resultat.setDate(resultat.getDate() + jours);
  return resultat;
}

@Injectable()
export class IndicateursService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async calculer(jours: number) {
    const minuit = new Date();
    minuit.setHours(0, 0, 0, 0);
    const fin = decaler(minuit, 1);
    const debut = decaler(fin, -jours);
    const avant = decaler(debut, -jours);

    const [actuel, precedent, parJour, parCanal, parHeure, produits, campagnes, impayes, enCours] = await Promise.all([
      this.periode(debut, fin),
      this.periode(avant, debut),
      this.parJour(debut, fin),
      this.lire(
        `SELECT v.canal, COUNT(*) AS nombre, SUM(v.montant) AS ca FROM (${ventesValidees()}) v
         WHERE v.date >= ? AND v.date < ? GROUP BY v.canal ORDER BY ca DESC`,
        [debut, fin],
      ),
      this.lire(
        `SELECT HOUR(c.created_at) AS heure, COUNT(*) AS nombre FROM commandes c
         WHERE ${dansMaBoutique('c')} AND c.type_commande = 'vente' AND c.statut <> 'annulée' AND c.created_at >= ? AND c.created_at < ?
         GROUP BY heure`,
        [debut, fin],
      ),
      this.produits(debut, fin, jours),
      this.campagnes(debut, fin),
      this.impayes(),
      this.livraisonsEnCours(minuit),
    ]);

    const ventesParHeure = new Map(parHeure.map((l) => [Number(l.heure), Number(l.nombre)]));
    return {
      jours,
      debut: jourLocal(debut),
      fin: jourLocal(decaler(fin, -1)),
      actuel,
      precedent,
      parJour,
      parCanal: parCanal.map((l) => ({ canal: l.canal, nombre: Number(l.nombre), ca: nombre(l.ca) })),
      parHeure: Array.from({ length: 24 }, (_, heure) => ({ heure, nombre: ventesParHeure.get(heure) ?? 0 })),
      ...produits,
      campagnes,
      impayes,
      livraisons: enCours,
    };
  }

  private lire(sql: string, parametres: unknown[] = []): Promise<Ligne[]> {
    return this.dataSource.query(sql, parametres);
  }

  /** Chiffres d'une période ; la période précédente sert de comparaison. */
  private async periode(debut: Date, fin: Date) {
    const dates = [debut, fin];
    const [[ventes], [statuts], [clients], [livraisons]] = await Promise.all([
      this.lire(
        `SELECT COUNT(*) AS nombre, SUM(v.montant) AS ca, SUM(v.cout) AS cout,
           SUM(v.montant_au_cout_connu) AS caAuCoutConnu
         FROM (${ventesValidees()}) v WHERE v.date >= ? AND v.date < ?`,
        dates,
      ),
      this.lire(
        `SELECT COUNT(*) AS total, SUM(statut = 'annulée') AS annulees, SUM(statut = 'retournée') AS retournees,
           SUM(statut IN ('validée', 'retournée')) AS validees
         FROM commandes WHERE ${dansMaBoutique()} AND type_commande = 'vente' AND date >= ? AND date < ?`,
        dates,
      ),
      // Un client est nouveau si sa première vente validée est dans la période
      this.lire(
        `SELECT COUNT(*) AS acheteurs, SUM(premiere >= ?) AS nouveaux FROM (
           SELECT client_id, MIN(date) AS premiere, SUM(date >= ? AND date < ?) AS achats
           FROM commandes WHERE ${dansMaBoutique()} AND type_commande = 'vente' AND statut = 'validée' AND date < ? GROUP BY client_id
         ) c WHERE achats > 0`,
        [debut, debut, fin, fin],
      ),
      this.lire(
        `SELECT SUM(l.statut = 'livrée') AS livrees, SUM(l.statut = 'échouée') AS echouees, SUM(l.cout) AS cout,
           AVG(IF(l.statut = 'livrée', TIMESTAMPDIFF(HOUR, l.created_at, l.date_livraison), NULL)) AS heures
         FROM livraisons l JOIN commandes c ON c.id = l.commande_id
         WHERE ${dansMaBoutique('c')} AND c.type_commande = 'vente' AND l.created_at >= ? AND l.created_at < ?`,
        dates,
      ),
    ]);
    const nombreVentes = Number(ventes.nombre);
    const ca = nombre(ventes.ca);
    const marge = nombre(ventes.caAuCoutConnu - ventes.cout);
    const caAuCoutConnu = nombre(ventes.caAuCoutConnu);
    const livrees = Number(livraisons.livrees ?? 0);
    const echouees = Number(livraisons.echouees ?? 0);
    const acheteurs = Number(clients.acheteurs);
    const nouveaux = Number(clients.nouveaux ?? 0);
    return {
      ca,
      nombreVentes,
      panierMoyen: nombre(rapport(ca, nombreVentes)),
      marge,
      tauxMarge: rapport(marge, caAuCoutConnu),
      /** Ventes sans prix d'achat : absentes de la marge */
      caSansCout: nombre(ca - caAuCoutConnu),
      tauxAnnulation: rapport(Number(statuts.annulees ?? 0), Number(statuts.total)),
      tauxRetour: rapport(Number(statuts.retournees ?? 0), Number(statuts.validees ?? 0)),
      acheteurs,
      nouveauxClients: nouveaux,
      tauxFidelite: rapport(acheteurs - nouveaux, acheteurs),
      livrees,
      echouees,
      tauxLivraison: rapport(livrees, livrees + echouees),
      delaiLivraisonHeures: livraisons.heures === null ? null : Math.round(Number(livraisons.heures)),
      coutLivraisons: nombre(livraisons.cout),
    };
  }

  /** Tous les jours de la période, y compris ceux sans vente. */
  private async parJour(debut: Date, fin: Date) {
    const lignes = await this.lire(
      `SELECT DATE_FORMAT(v.date, '%Y-%m-%d') AS jour, COUNT(*) AS nombre, SUM(v.montant) AS ca FROM (${ventesValidees()}) v
       WHERE v.date >= ? AND v.date < ? GROUP BY jour`,
      [debut, fin],
    );
    const parDate = new Map(lignes.map((l) => [l.jour, l]));
    const jours: { jour: string; nombre: number; ca: number }[] = [];
    for (let date = debut; date < fin; date = decaler(date, 1)) {
      const jour = jourLocal(date);
      const ligne = parDate.get(jour);
      jours.push({ jour, nombre: Number(ligne?.nombre ?? 0), ca: nombre(ligne?.ca) });
    }
    return jours;
  }

  private async produits(debut: Date, fin: Date, jours: number) {
    const [lignes, produits] = await Promise.all([
      this.lire(
        `SELECT d.produit_id AS produitId, SUM(d.quantite) AS quantite, SUM(d.quantite * d.prix_unitaire) AS ca
         FROM details_commandes d JOIN commandes c ON c.id = d.commande_id
         WHERE ${dansMaBoutique('c')} AND c.type_commande = 'vente' AND c.statut = 'validée' AND c.date >= ? AND c.date < ?
         GROUP BY d.produit_id`,
        [debut, fin],
      ),
      lireProduits(),
    ]);
    const ventes = new Map(lignes.map((l) => [l.produitId, { quantite: Number(l.quantite), ca: nombre(l.ca) }]));
    const tous = [...produits.values()];
    const enStock = tous.filter((p) => p.stockActuel > 0);
    return {
      topProduits: [...ventes]
        .map(([id, vente]) => ({ id, nom: produits.get(id)?.nom ?? `n° ${id}`, ...vente }))
        .sort((a, b) => b.ca - a.ca)
        .slice(0, TAILLE_CLASSEMENT),
      /** Au rythme de la période, ces produits seront épuisés dans les deux semaines */
      aCommander: tous
        .filter((p) => ventes.has(p.id))
        .map((p) => ({
          id: p.id,
          nom: p.nom,
          stock: p.stockActuel,
          joursRestants: Math.floor((p.stockActuel * jours) / ventes.get(p.id).quantite),
        }))
        .filter((p) => p.joursRestants <= JOURS_REAPPROVISIONNEMENT)
        .sort((a, b) => a.joursRestants - b.joursRestants)
        .slice(0, TAILLE_CLASSEMENT),
      /** En stock, mais aucune vente sur la période */
      dormants: enStock
        .filter((p) => !ventes.has(p.id))
        .map((p) => ({ id: p.id, nom: p.nom, stock: p.stockActuel, valeur: nombre(p.stockActuel * (p.prixAchat ?? 0)) }))
        .sort((a, b) => b.valeur - a.valeur || b.stock - a.stock)
        .slice(0, TAILLE_CLASSEMENT),
      stock: {
        valeur: nombre(enStock.reduce((somme, p) => somme + p.stockActuel * (p.prixAchat ?? 0), 0)),
        sansPrixAchat: enStock.filter((p) => p.prixAchat === null).length,
        ruptures: tous.filter((p) => p.stockActuel === 0).length,
      },
    };
  }

  /** Campagnes en cours pendant la période, avec toutes les ventes qu'elles ont amenées. */
  private async campagnes(debut: Date, fin: Date) {
    const lignes = await this.lire(
      `SELECT k.id, k.nom, k.type, k.canal, k.depense, k.vues, COUNT(v.id) AS nombre, SUM(v.montant) AS ca,
         COALESCE(k.date_fin, k.date_debut) AS fin, MAX(v.date) AS derniereVente
       FROM campagnes k LEFT JOIN (${ventesValidees()}) v ON v.campagne_id = k.id
       WHERE ${dansMaBoutique('k')} AND k.date_debut < ?
       GROUP BY k.id
       HAVING fin >= ? OR derniereVente >= ?
       ORDER BY ca DESC, k.id DESC LIMIT 20`,
      [fin, debut, debut],
    );
    return lignes.map(({ id, nom, type, canal, ...l }) => {
      const depense = nombre(l.depense);
      const ca = nombre(l.ca);
      const ventes = Number(l.nombre);
      return {
        id, nom, type, canal, depense, ca,
        nombre: ventes,
        vues: l.vues,
        /** Ventes obtenues pour 1 dépensé (ROAS) */
        roas: rapport(ca, depense),
        coutParVente: rapport(depense, ventes),
        ventesPour1000Vues: rapport(ventes * 1000, l.vues ?? 0),
      };
    });
  }

  /** Ce que les clients doivent encore, toutes dates confondues. */
  private async impayes() {
    const [ligne] = await this.lire(
      `SELECT COUNT(*) AS nombre, SUM(reste) AS montant FROM (
         SELECT v.montant + v.frais_livraison - COALESCE((
           SELECT SUM(IF(p.type = 'remboursement', -p.montant, p.montant)) FROM paiements p WHERE p.commande_id = v.id
         ), 0) AS reste
         FROM (${ventesValidees()}) v
       ) r WHERE reste > 0`,
    );
    return { nombre: Number(ligne.nombre), montant: nombre(ligne.montant) };
  }

  private async livraisonsEnCours(aujourdhui: Date) {
    const [ligne] = await this.lire(
      `SELECT SUM(c.type_commande = 'vente') AS sortantes, SUM(c.type_commande = 'achat') AS entrantes,
         SUM(l.date_prevue < ?) AS enRetard
       FROM livraisons l JOIN commandes c ON c.id = l.commande_id
       WHERE ${dansMaBoutique('l')} AND l.statut IN ('prévue', 'en cours') AND c.statut <> 'annulée'`,
      [jourLocal(aujourdhui)],
    );
    return {
      sortantes: Number(ligne.sortantes ?? 0),
      entrantes: Number(ligne.entrantes ?? 0),
      enRetard: Number(ligne.enRetard ?? 0),
    };
  }
}
