import type * as E from "@/types/entites";
import { aujourdhui, formaterDate, formaterJour, formaterNombre } from "./format";
import { formaterMontant } from "./magasin";

/** Une ligne renvoyée par l'API. */
export type Ligne = { id: number };

export type Colonne<T> = {
  titre: string;
  valeur?: (ligne: T) => string | number | null | undefined | false;
  /** Affiche le nom de la ligne n° `id` d'un autre écran */
  relation?: { ecran: string; id: (ligne: T) => number | null };
  /** Couleur AdminLTE : success, danger, warning, info, default */
  couleur?: (ligne: T) => string | undefined;
};

export type Champ = {
  nom: string;
  libelle: string;
  type?: "texte" | "long" | "nombre" | "montant" | "ouinon" | "email" | "telephone" | "url" | "motdepasse" | "date" | "photo";
  /** Liste de choix fixes */
  options?: { valeur: string; libelle: string }[];
  /** Liste des lignes d'un autre écran ; la valeur envoyée est l'identifiant */
  relation?: string;
  facultatif?: boolean;
  /** Texte du choix vide, « Aucun » par défaut */
  vide?: string;
  min?: number;
  max?: number;
  creationSeulement?: boolean;
  /** Rangé sous « Plus de détails », fermé sur téléphone */
  secondaire?: boolean;
  /** Valeur proposée à l'ajout */
  defaut?: string;
  aide?: string;
};

export type ActionLigne<T> = {
  titre: string;
  icone: string;
  couleur: string;
  visible: (ligne: T) => boolean;
  /** Modification envoyée à l'API, ou adresse d'une action sans contenu */
  modification?: Record<string, unknown>;
  adresse?: (ligne: T) => string;
  confirmation?: string;
};

export type Ecran<T = Ligne> = {
  titre: string;
  service: string;
  module: string;
  /** Nom d'une ligne, pour les listes de choix, les confirmations et le titre des fiches sur téléphone */
  nomLigne: (ligne: T) => string;
  photo?: (ligne: T) => string | null;
  colonnes: Colonne<T>[];
  /** Sans champs, l'écran est en lecture seule */
  champs?: Champ[];
  modifiable?: (ligne: T) => boolean;
  supprimable?: (ligne: T) => boolean;
  actions?: ActionLigne<T>[];
  /** Quand le formulaire crée autre chose que les lignes affichées */
  creation?: { module: string; bouton: string };
  /** Liste qui grandit sans cesse : l'API donne les lignes par lots, les plus récentes d'abord */
  parLots?: boolean;
  /** L'API ne sait pas lire une ligne seule */
  sansFiche?: boolean;
};

// Chaque écran est décrit avec son propre type, puis rangé dans une liste commune.
const ecran = <T extends Ligne>(description: Ecran<T>) => description as unknown as Ecran;

const NOM: Champ = { nom: "nom", libelle: "Nom", max: 100 };
const DESCRIPTION: Champ = { nom: "description", libelle: "Description", type: "long", facultatif: true };
const DATE: Champ = { nom: "date", libelle: "Date", type: "date", facultatif: true, aide: "Laissez vide pour maintenant." };

const COULEURS_STATUT = { "en attente": "warning", "validée": "success", "annulée": "default", "retournée": "danger" };
export const COULEURS_LIVRAISON = { "prévue": "default", "en cours": "info", "livrée": "success", "échouée": "danger" };
const COULEURS_SEGMENT = { prospect: "default", "récent": "info", "fidèle": "success", inactif: "warning" };

export const CANAUX: Record<E.Canal, string> = {
  magasin: "Magasin",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
  facebook: "Facebook",
  instagram: "Instagram",
  site: "Site",
  telephone: "Téléphone",
  autre: "Autre",
};
const OPTIONS_CANAL = Object.entries(CANAUX).map(([valeur, libelle]) => ({ valeur, libelle }));
export const CANAL: Champ = { nom: "canal", libelle: "Canal", options: OPTIONS_CANAL };

/** Choix dont la valeur s'affiche telle quelle, avec une majuscule */
const choix = (...valeurs: string[]) =>
  valeurs.map((valeur) => ({ valeur, libelle: valeur[0].toUpperCase() + valeur.slice(1) }));

const nomTiers = (commande: E.CommandeLiee | null | undefined) => (commande?.client ?? commande?.fournisseur)?.nom;
const enCours = (l: E.Livraison) => l.statut === "prévue" || l.statut === "en cours";
const enRetard = (jour: string | null) => !!jour && jour.slice(0, 10) < aujourdhui();

const nomRangement = (r: E.Rangement) => (r.rayon ? `${r.rayon.nom} / ${r.nom}` : r.nom);

const fournisseurs = ecran<E.Tiers>({
  titre: "Fournisseurs",
  service: "ServiceCommande",
  module: "fournisseur",
  nomLigne: (l) => l.nom,
  colonnes: [
    { titre: "Nom", valeur: (l) => l.nom },
    { titre: "Adresse", valeur: (l) => l.adresse },
    { titre: "Contact", valeur: (l) => l.contact },
  ],
  champs: [
    NOM,
    { nom: "adresse", libelle: "Adresse", facultatif: true },
    { nom: "contact", libelle: "Contact", max: 50, facultatif: true },
  ],
});

// Les utilisateurs, rôles, permissions et ressources se recréent à la main
export const RESTAURABLES = [
  "produit", "categorie", "entrepot", "rayon", "rangement", "mouvementsStock", "client", "fournisseur", "commande", "paiement",
  "livraison", "campagne", "interaction", "notification",
];

/** Champs simples d'un élément supprimé, gardé en JSON. */
function resumeCopie(contenu: string | null) {
  try {
    return Object.entries(JSON.parse(contenu ?? "{}"))
      .filter(([cle, v]) => v !== null && typeof v !== "object" && !["createdAt", "updatedAt"].includes(cle))
      .map(([cle, v]) => `${cle} : ${v}`)
      .join(", ");
  } catch {
    return contenu;
  }
}

const couleurBoutique = (p: E.Produit) => (p.enVente ? (p.prixVente === null ? "warning" : "success") : undefined);

/** Tous les écrans de gestion. La clé est l'adresse de la page. */
export const ECRANS: Record<string, Ecran> = {
  "Stock/Produits": ecran<E.Produit>({
    titre: "Produits",
    service: "ServiceStock",
    module: "produit",
    nomLigne: (l) => l.nom,
    photo: (l) => l.imageUrl,
    colonnes: [
      { titre: "Nom", valeur: (l) => l.nom },
      { titre: "Description", valeur: (l) => l.description },
      { titre: "Catégorie", valeur: (l) => l.categorie?.nom },
      {
        titre: "Stock",
        valeur: (l) => formaterNombre(l.stockActuel),
        couleur: (l) => (l.stockActuel <= l.seuilAlerte ? "danger" : "success"),
      },
      { titre: "Seuil d'alerte", valeur: (l) => formaterNombre(l.seuilAlerte) },
      { titre: "Prix de vente", valeur: (l) => l.prixVente !== null && formaterMontant(l.prixVente) },
      { titre: "Boutique", valeur: (l) => l.enVente && (l.prixVente === null ? "Prix manquant" : "En vente"), couleur: couleurBoutique },
    ],
    champs: [
      { nom: "imageUrl", libelle: "Photo", type: "photo", facultatif: true },
      NOM,
      { nom: "prixVente", libelle: "Prix de vente", type: "montant", facultatif: true },
      {
        nom: "stockActuel",
        libelle: "Combien en avez-vous ?",
        type: "nombre",
        min: 0,
        creationSeulement: true,
        aide: "Ensuite, le stock change avec les mouvements et les commandes validées.",
      },
      { nom: "enVente", libelle: "Montrer ce produit aux clients dans la boutique", type: "ouinon", defaut: "true" },
      { ...DESCRIPTION, secondaire: true },
      { nom: "categorieId", libelle: "Catégorie", relation: "Stock/categories_produits", facultatif: true, vide: "Aucune", secondaire: true },
      {
        nom: "seuilAlerte",
        libelle: "Seuil d'alerte",
        type: "nombre",
        min: 0,
        defaut: "1",
        secondaire: true,
        aide: "Vous êtes prévenu quand il en reste ce nombre ou moins.",
      },
      {
        nom: "ancienPrix",
        libelle: "Ancien prix",
        type: "montant",
        facultatif: true,
        secondaire: true,
        aide: "Pour une promotion : la boutique le montre barré s'il dépasse le prix de vente. Mettez un prix que vous avez vraiment pratiqué.",
      },
      {
        nom: "prixAchat",
        libelle: "Prix d'achat",
        type: "montant",
        facultatif: true,
        secondaire: true,
        aide: "Sert à calculer la marge. Mis à jour par chaque achat validé.",
      },
    ],
  }),
  "Stock/categories_produits": ecran<E.Categorie>({
    titre: "Catégories de produits",
    service: "ServiceStock",
    module: "categorie",
    nomLigne: (l) => l.nom,
    colonnes: [
      { titre: "Nom", valeur: (l) => l.nom },
      { titre: "Description", valeur: (l) => l.description },
      { titre: "Catégorie parente", valeur: (l) => l.parent?.nom },
    ],
    champs: [
      NOM,
      DESCRIPTION,
      { nom: "parentId", libelle: "Catégorie parente", relation: "Stock/categories_produits", facultatif: true },
    ],
  }),
  "Stock/mouvements_stock": ecran<E.Mouvement>({
    titre: "Mouvements de stock",
    service: "ServiceStock",
    module: "mouvementsStock",
    parLots: true,
    nomLigne: (l) => `${l.typeMouvement} de ${l.quantite} « ${l.produit?.nom ?? `produit n° ${l.produitId}`} »`,
    colonnes: [
      { titre: "Date", valeur: (l) => formaterDate(l.date) },
      { titre: "Type", valeur: (l) => l.typeMouvement, couleur: (l) => (l.typeMouvement === "entrée" ? "success" : "warning") },
      { titre: "Produit", valeur: (l) => l.produit?.nom },
      { titre: "Quantité", valeur: (l) => formaterNombre(l.quantite) },
      { titre: "Rangement", valeur: (l) => l.rangement && nomRangement(l.rangement) },
      { titre: "Origine", valeur: (l) => (l.commandeId ? `Commande n° ${l.commandeId}` : l.transfertId ? "Transfert" : "Saisie") },
    ],
    champs: [
      {
        nom: "typeMouvement",
        libelle: "Type",
        options: [
          { valeur: "entrée", libelle: "Entrée" },
          { valeur: "sortie", libelle: "Sortie" },
        ],
      },
      { nom: "produitId", libelle: "Produit", relation: "Stock/Produits" },
      { nom: "quantite", libelle: "Quantité", type: "nombre", min: 1 },
      { nom: "rangementId", libelle: "Rangement", relation: "Stock/rangements", facultatif: true, vide: "Non rangé" },
      DATE,
    ],
    // Un mouvement né d'une commande ou d'un transfert ne se change pas à la main
    modifiable: (l) => !l.commandeId && !l.transfertId,
    supprimable: (l) => !l.commandeId && !l.transfertId,
  }),
  "Stock/stock_par_rangement": ecran<E.StockRangement>({
    titre: "Stock par rangement",
    service: "ServiceStock",
    module: "stockRangement",
    nomLigne: (l) => l.produit?.nom ?? "",
    colonnes: [
      { titre: "Produit", valeur: (l) => l.produit?.nom },
      { titre: "Entrepôt", valeur: (l) => l.rangement?.rayon?.entrepot?.nom },
      {
        titre: "Rangement",
        valeur: (l) => (l.rangement ? nomRangement(l.rangement) : "Non rangé"),
        couleur: (l) => (l.rangement ? undefined : "default"),
      },
      { titre: "Quantité", valeur: (l) => formaterNombre(l.quantite) },
    ],
    creation: { module: "transfert", bouton: "Transférer" },
    champs: [
      { nom: "produitId", libelle: "Produit", relation: "Stock/Produits" },
      { nom: "deRangementId", libelle: "Depuis", relation: "Stock/rangements", facultatif: true, vide: "Non rangé" },
      { nom: "versRangementId", libelle: "Vers", relation: "Stock/rangements", facultatif: true, vide: "Non rangé" },
      { nom: "quantite", libelle: "Quantité", type: "nombre", min: 1 },
    ],
    sansFiche: true,
    modifiable: () => false,
    supprimable: () => false,
  }),
  "Stock/entrepots": ecran<E.Entrepot>({
    titre: "Entrepôts",
    service: "ServiceStock",
    module: "entrepot",
    nomLigne: (l) => l.nom,
    colonnes: [
      { titre: "Nom", valeur: (l) => l.nom },
      { titre: "Adresse", valeur: (l) => l.adresse },
    ],
    champs: [NOM, { nom: "adresse", libelle: "Adresse" }],
  }),
  "Stock/rayons": ecran<E.Rayon>({
    titre: "Rayons",
    service: "ServiceStock",
    module: "rayon",
    nomLigne: (l) => l.nom,
    colonnes: [
      { titre: "Nom", valeur: (l) => l.nom },
      { titre: "Entrepôt", valeur: (l) => l.entrepot?.nom },
    ],
    champs: [NOM, { nom: "entrepotId", libelle: "Entrepôt", relation: "Stock/entrepots" }],
  }),
  "Stock/rangements": ecran<E.Rangement>({
    titre: "Rangements",
    service: "ServiceStock",
    module: "rangement",
    nomLigne: nomRangement,
    colonnes: [
      { titre: "Nom", valeur: (l) => l.nom },
      { titre: "Rayon", valeur: (l) => l.rayon?.nom },
    ],
    champs: [NOM, { nom: "rayonId", libelle: "Rayon", relation: "Stock/rayons" }],
  }),

  "commandes/commandes": ecran<E.Commande>({
    titre: "Commandes",
    service: "ServiceCommande",
    module: "commande",
    parLots: true,
    nomLigne: (l) => `commande n° ${l.id}, ${(l.client ?? l.fournisseur)?.nom ?? l.typeCommande}`,
    colonnes: [
      { titre: "Date", valeur: (l) => formaterDate(l.date) },
      { titre: "Type", valeur: (l) => l.typeCommande },
      { titre: "Client ou fournisseur", valeur: (l) => (l.client ?? l.fournisseur)?.nom },
      { titre: "Canal", valeur: (l) => l.canal && CANAUX[l.canal] },
      { titre: "Total", valeur: (l) => formaterMontant(l.total) },
      {
        titre: "Reste à payer",
        valeur: (l) => (l.reste < 0 ? `À rembourser : ${formaterMontant(-l.reste)}` : l.reste > 0 ? formaterMontant(l.reste) : l.paye > 0 && "Payé"),
        couleur: (l) => (l.reste < 0 ? "danger" : l.reste === 0 && l.paye > 0 ? "success" : undefined),
      },
      { titre: "Statut", valeur: (l) => l.statut, couleur: (l) => COULEURS_STATUT[l.statut] },
    ],
    champs: [], // Formulaire particulier : components/crud/FormulaireCommande.tsx
    modifiable: (l) => l.statut === "en attente",
    supprimable: (l) => l.statut === "en attente" || l.statut === "annulée",
    actions: [
      {
        titre: "Valider",
        icone: "check",
        couleur: "success",
        visible: (l) => l.statut === "en attente",
        modification: { statut: "validée" },
        confirmation: "Le stock sera mis à jour et la commande ne pourra plus être modifiée.",
      },
      {
        titre: "Annuler la commande",
        icone: "ban",
        couleur: "warning",
        visible: (l) => l.statut === "en attente",
        modification: { statut: "annulée" },
        confirmation: "Une commande annulée ne peut plus être modifiée.",
      },
      {
        titre: "Marchandise retournée",
        icone: "undo",
        couleur: "warning",
        visible: (l) => l.statut === "validée",
        modification: { statut: "retournée" },
        confirmation: "Toute la commande est annulée et le stock est remis comme avant. Un paiement déjà reçu sera à rembourser.",
      },
    ],
  }),
  "commandes/details_commandes": ecran<E.DetailCommande>({
    titre: "Détails des commandes",
    service: "ServiceCommande",
    module: "detailCommande",
    parLots: true,
    sansFiche: true,
    nomLigne: (l) => `ligne n° ${l.id}`,
    colonnes: [
      { titre: "Commande", valeur: (l) => l.commandeId },
      { titre: "Produit", relation: { ecran: "Stock/Produits", id: (l) => l.produitId } },
      { titre: "Quantité", valeur: (l) => formaterNombre(l.quantite) },
      { titre: "Prix unitaire", valeur: (l) => formaterNombre(l.prixUnitaire) },
      { titre: "Montant", valeur: (l) => formaterNombre(l.quantite * l.prixUnitaire) },
    ],
  }),
  "commandes/fournisseurs": fournisseurs,
  "commandes/paiements": ecran<E.Paiement>({
    titre: "Paiements",
    service: "ServiceCommande",
    module: "paiement",
    parLots: true,
    nomLigne: (l) => `${l.type} de ${formaterMontant(l.montant)}`,
    colonnes: [
      { titre: "Date", valeur: (l) => formaterDate(l.date) },
      { titre: "Commande", valeur: (l) => `n° ${l.commandeId}` },
      { titre: "Client ou fournisseur", valeur: (l) => nomTiers(l.commande) },
      { titre: "Type", valeur: (l) => l.type, couleur: (l) => (l.type === "remboursement" ? "warning" : undefined) },
      { titre: "Montant", valeur: (l) => formaterMontant(l.montant) },
      { titre: "Moyen", valeur: (l) => l.moyen },
      { titre: "Référence", valeur: (l) => l.reference },
    ],
    champs: [
      { nom: "commandeId", libelle: "Commande", relation: "commandes/commandes" },
      { nom: "type", libelle: "Type", options: choix("paiement", "remboursement"), defaut: "paiement" },
      { nom: "montant", libelle: "Montant", type: "montant", min: 0.01 },
      { nom: "moyen", libelle: "Moyen", options: choix("espèces", "mobile money", "carte", "virement", "autre") },
      { nom: "reference", libelle: "Référence", max: 100, facultatif: true, aide: "Numéro de transaction ou de reçu." },
      DATE,
    ],
    // Une erreur se corrige en supprimant le paiement, qui reste dans la corbeille
    modifiable: () => false,
  }),
  "commandes/livraisons": ecran<E.Livraison>({
    titre: "Livraisons",
    service: "ServiceCommande",
    module: "livraison",
    parLots: true,
    nomLigne: (l) => `livraison n° ${l.id}`,
    colonnes: [
      { titre: "Sens", valeur: (l) => (l.commande?.typeCommande === "achat" ? "Entrante" : "Sortante") },
      { titre: "Commande", valeur: (l) => `n° ${l.commandeId}` },
      { titre: "Client ou fournisseur", valeur: (l) => nomTiers(l.commande) },
      { titre: "Adresse", valeur: (l) => l.adresse },
      { titre: "Transporteur", valeur: (l) => [l.transporteur, l.numeroSuivi].filter(Boolean).join(", ") },
      {
        titre: "Prévue le",
        valeur: (l) => formaterJour(l.datePrevue),
        couleur: (l) => (enCours(l) && enRetard(l.datePrevue) ? "danger" : undefined),
      },
      { titre: "Livrée le", valeur: (l) => formaterDate(l.dateLivraison) },
      { titre: "Statut", valeur: (l) => l.statut, couleur: (l) => COULEURS_LIVRAISON[l.statut] },
    ],
    champs: [
      { nom: "commandeId", libelle: "Commande", relation: "commandes/commandes", creationSeulement: true },
      { nom: "transporteur", libelle: "Livreur ou transporteur", max: 100, facultatif: true },
      { nom: "numeroSuivi", libelle: "Numéro de suivi ou téléphone du livreur", max: 100, facultatif: true, aide: "Visible par le client sur sa page de suivi." },
      { nom: "adresse", libelle: "Adresse", facultatif: true, aide: "Laissez vide pour reprendre l'adresse du client." },
      { nom: "datePrevue", libelle: "Date prévue", type: "date", facultatif: true },
      { nom: "cout", libelle: "Coût pour le magasin", type: "montant", min: 0, defaut: "0" },
      { nom: "note", libelle: "Note interne", type: "long", max: 1000, facultatif: true },
    ],
    actions: [
      { titre: "En route", icone: "truck", couleur: "info", visible: (l) => l.statut === "prévue" || l.statut === "échouée", modification: { statut: "en cours" } },
      { titre: "Livrée", icone: "check", couleur: "success", visible: enCours, modification: { statut: "livrée" } },
      {
        titre: "Échec de livraison",
        icone: "times",
        couleur: "warning",
        visible: (l) => l.statut === "en cours",
        modification: { statut: "échouée" },
        confirmation: "La livraison pourra repartir. Si la marchandise revient au magasin, marquez aussi la commande comme retournée.",
      },
    ],
  }),

  "crm/clients": ecran<E.Client>({
    titre: "Clients",
    service: "ServiceCommande",
    module: "client",
    nomLigne: (l) => l.nom,
    colonnes: [
      { titre: "Nom", valeur: (l) => l.nom },
      { titre: "Téléphone", valeur: (l) => l.telephone ?? l.contact },
      { titre: "Adresse", valeur: (l) => l.adresse },
      { titre: "Connu par", valeur: (l) => l.canal && CANAUX[l.canal] },
      { titre: "Achats", valeur: (l) => l.nombreAchats },
      { titre: "Dernier achat", valeur: (l) => formaterDate(l.dernierAchat) },
      { titre: "Segment", valeur: (l) => l.segment, couleur: (l) => COULEURS_SEGMENT[l.segment] },
    ],
    champs: [
      NOM,
      { nom: "telephone", libelle: "Téléphone", type: "telephone", max: 20, facultatif: true, aide: "Permet de reconnaître le client quand il commande sur le site." },
      { nom: "email", libelle: "Email", type: "email", max: 100, facultatif: true },
      { nom: "adresse", libelle: "Adresse", facultatif: true },
      { nom: "contact", libelle: "Autre contact", max: 50, facultatif: true },
      { ...CANAL, libelle: "Connu par", facultatif: true, vide: "Non précisé" },
      { nom: "note", libelle: "Note", type: "long", facultatif: true },
    ],
  }),
  "crm/echanges": ecran<E.Interaction>({
    titre: "Échanges et relances",
    service: "ServiceCommande",
    module: "interaction",
    parLots: true,
    nomLigne: (l) => `${l.type} avec ${l.client?.nom ?? "un client"}`,
    colonnes: [
      { titre: "Date", valeur: (l) => formaterDate(l.date) },
      { titre: "Client", valeur: (l) => l.client?.nom },
      { titre: "Type", valeur: (l) => l.type, couleur: (l) => (l.type === "réclamation" ? "danger" : undefined) },
      { titre: "Contenu", valeur: (l) => l.contenu },
      {
        titre: "Relance",
        valeur: (l) => l.dateRelance && `${formaterJour(l.dateRelance)}${l.relanceFaite ? " (faite)" : ""}`,
        couleur: (l) => (relanceAFaire(l) ? "danger" : l.dateRelance ? (l.relanceFaite ? "success" : "info") : undefined),
      },
    ],
    champs: [
      { nom: "clientId", libelle: "Client", relation: "crm/clients" },
      { nom: "type", libelle: "Type", options: choix("appel", "message", "visite", "réclamation", "autre") },
      { nom: "contenu", libelle: "Ce qui a été dit", type: "long" },
      { nom: "dateRelance", libelle: "À recontacter le", type: "date", facultatif: true },
    ],
    actions: [
      {
        titre: "Relance faite",
        icone: "check",
        couleur: "success",
        visible: (l) => !!l.dateRelance && !l.relanceFaite,
        modification: { relanceFaite: true },
      },
    ],
  }),
  "crm/campagnes": ecran<E.Campagne>({
    titre: "Campagnes et lives",
    service: "ServiceCommande",
    module: "campagne",
    nomLigne: (l) => l.nom,
    colonnes: [
      { titre: "Nom", valeur: (l) => l.nom },
      { titre: "Type", valeur: (l) => l.type },
      { titre: "Canal", valeur: (l) => CANAUX[l.canal] },
      { titre: "Dépense", valeur: (l) => formaterMontant(l.depense) },
      { titre: "Vues", valeur: (l) => l.vues !== null && formaterNombre(l.vues) },
      { titre: "Début", valeur: (l) => formaterJour(l.dateDebut) },
      { titre: "Fin", valeur: (l) => formaterJour(l.dateFin) },
    ],
    champs: [
      NOM,
      { nom: "type", libelle: "Type", options: choix("live", "vidéo", "publicité", "influenceur", "promotion") },
      CANAL,
      { nom: "depense", libelle: "Dépense", type: "montant", min: 0, defaut: "0", aide: "Publicité, cadeaux, influenceur…" },
      { nom: "vues", libelle: "Nombre de vues", type: "nombre", min: 0, facultatif: true, aide: "À relever dans TikTok après la campagne." },
      { nom: "dateDebut", libelle: "Début", type: "date" },
      { nom: "dateFin", libelle: "Fin", type: "date", facultatif: true },
    ],
  }),

  "notification/notification": ecran<E.Notification>({
    titre: "Notifications",
    service: "ServiceNotif",
    module: "notification",
    parLots: true,
    nomLigne: (l) => `notification n° ${l.id}`,
    colonnes: [
      { titre: "Date", valeur: (l) => formaterDate(l.dateEnvoi) },
      { titre: "Type", valeur: (l) => l.typeNotification },
      { titre: "Message", valeur: (l) => l.message },
      { titre: "Statut", valeur: (l) => l.status, couleur: (l) => (l.status === "lu" ? "default" : "info") },
    ],
    champs: [
      { nom: "typeNotification", libelle: "Type", max: 50 },
      { nom: "message", libelle: "Message", type: "long" },
      { nom: "produitId", libelle: "Produit concerné", relation: "Stock/Produits", facultatif: true },
      { nom: "userId", libelle: "Utilisateur concerné", relation: "administration/users", facultatif: true },
    ],
    actions: [
      {
        titre: "Marquer comme lu",
        icone: "check",
        couleur: "success",
        visible: (l) => l.status === "non-lu",
        modification: { status: "lu" },
      },
    ],
  }),

  "administration/users": ecran<E.Utilisateur>({
    titre: "Utilisateurs",
    service: "authService",
    module: "utilisateurs",
    nomLigne: (l) => l.name,
    colonnes: [
      { titre: "Nom", valeur: (l) => l.name },
      { titre: "Email ou téléphone", valeur: (l) => l.email },
      { titre: "Rôle", valeur: (l) => l.role?.nom ?? "Aucun", couleur: (l) => (l.role ? undefined : "warning") },
    ],
    champs: [
      { nom: "name", libelle: "Nom", min: 3, max: 100 },
      { nom: "email", libelle: "Email ou téléphone", max: 100, aide: "Sert à se connecter." },
      { nom: "password", libelle: "Mot de passe", type: "motdepasse", min: 8, max: 72 },
      { nom: "roleId", libelle: "Rôle", relation: "administration/role", facultatif: true },
    ],
  }),
  "administration/role": ecran<E.Role>({
    titre: "Rôles",
    service: "authService",
    module: "roles",
    nomLigne: (l) => l.nom,
    colonnes: [
      { titre: "Nom", valeur: (l) => l.nom },
      { titre: "Description", valeur: (l) => l.description },
      { titre: "Permissions", valeur: (l) => l.permissions.length },
    ],
    champs: [{ ...NOM, max: 50 }, { ...DESCRIPTION, max: 255 }],
  }),
  "administration/permission": ecran<E.Permission>({
    titre: "Permissions",
    service: "authService",
    module: "permission",
    nomLigne: (l) => l.nom,
    colonnes: [
      { titre: "Nom", valeur: (l) => l.nom },
      { titre: "Action", valeur: (l) => l.action },
      { titre: "Ressource", valeur: (l) => l.module },
    ],
    champs: [
      { ...NOM, max: 50, facultatif: true, aide: "Laissez vide pour « action ressource »." },
      {
        nom: "action",
        libelle: "Action",
        options: [
          { valeur: "read", libelle: "Lire" },
          { valeur: "create", libelle: "Ajouter" },
          { valeur: "update", libelle: "Modifier" },
          { valeur: "delete", libelle: "Supprimer" },
        ],
      },
      { nom: "module", libelle: "Nom de la ressource", max: 50 },
    ],
  }),
  "administration/ressource": ecran<E.Ressource>({
    titre: "Ressources",
    service: "authService",
    module: "ressources",
    nomLigne: (l) => l.nom,
    colonnes: [
      { titre: "Nom", valeur: (l) => l.nom },
      { titre: "Service", valeur: (l) => l.serviceName },
      { titre: "Permissions", valeur: (l) => l.permission.length },
    ],
    champs: [
      { ...NOM, max: 50, aide: "Les quatre permissions (lire, ajouter, modifier, supprimer) sont créées en même temps." },
      { nom: "serviceName", libelle: "Service", max: 50 },
    ],
  }),

  "logs/userLogs": ecran<E.Log>({
    titre: "Actions des utilisateurs",
    service: "logService",
    module: "log",
    parLots: true,
    nomLigne: (l) => `action n° ${l.id}`,
    colonnes: [
      { titre: "Date", valeur: (l) => formaterDate(l.dateAction) },
      { titre: "Action", valeur: (l) => l.typeAction },
      { titre: "Module", valeur: (l) => l.module },
      { titre: "Description", valeur: (l) => l.description },
    ],
  }),
  "logs/corbeille": ecran<E.ElementCorbeille>({
    titre: "Corbeille",
    service: "logService",
    module: "corbeille",
    parLots: true,
    nomLigne: (l) => `élément n° ${l.id}`,
    colonnes: [
      { titre: "Date de suppression", valeur: (l) => formaterDate(l.dateSuppression) },
      { titre: "Type", valeur: (l) => l.typeElement },
      { titre: "Contenu", valeur: (l) => resumeCopie(l.contenu) },
    ],
    actions: [
      {
        titre: "Restaurer",
        icone: "undo",
        couleur: "success",
        visible: (l) => RESTAURABLES.includes(l.typeElement ?? ""),
        adresse: (l) => `gateway/corbeille/${l.id}/restaurer`,
        confirmation: "L'élément est recréé avec un nouveau numéro. Une commande revient « en attente ».",
      },
    ],
  }),
};

/** Date de relance atteinte, sans que le client ait été recontacté */
export const relanceAFaire = (l: E.Interaction) => !!l.dateRelance && !l.relanceFaite && l.dateRelance.slice(0, 10) <= aujourdhui();

/** Nombre de lignes que l'API donne au plus pour un écran `parLots`. */
export const TAILLE_LOT = 1000;

/** Pages du menu qui ont leur propre code, hors ECRANS */
const AUTRES_PAGES: Record<string, string> = {
  "ma-boutique": "Ma boutique",
  "administration/boutiques": "Boutiques",
  "logs/journals": "Journal des services",
};
export const titreEcran = (cle: string) => ECRANS[cle]?.titre ?? AUTRES_PAGES[cle];

const MENU = [
  {
    titre: "Stock",
    icone: "cubes",
    ecrans: ["Stock/Produits", "Stock/categories_produits", "Stock/mouvements_stock", "Stock/stock_par_rangement", "Stock/entrepots", "Stock/rayons", "Stock/rangements"],
  },
  {
    titre: "Ventes et achats",
    icone: "shopping-cart",
    ecrans: ["commandes/commandes", "commandes/paiements", "commandes/livraisons", "commandes/details_commandes", "commandes/fournisseurs"],
  },
  {
    titre: "Clients",
    icone: "address-book-o",
    ecrans: ["crm/clients", "crm/echanges", "crm/campagnes"],
  },
  { titre: "Notifications", icone: "bell-o", ecrans: ["notification/notification"] },
  {
    titre: "Administration",
    icone: "users",
    ecrans: ["ma-boutique", "administration/boutiques", "administration/users", "administration/role", "administration/permission", "administration/ressource"],
  },
  { titre: "Journaux", icone: "history", ecrans: ["logs/userLogs", "logs/journals", "logs/corbeille"] },
];

/** La boutique principale gère les autres, et la liste des droits commune à toutes. */
export const BOUTIQUE_PRINCIPALE = 1;
const RESERVES = ["administration/boutiques", "administration/permission", "administration/ressource"];

/** Menu d'un compte, selon sa boutique */
export const menuPour = (boutiqueId: number | undefined) =>
  MENU.map((groupe) => ({
    ...groupe,
    ecrans: groupe.ecrans.filter((cle) => boutiqueId === BOUTIQUE_PRINCIPALE || !RESERVES.includes(cle)),
  }));

/** Adresse dans la gateway d'un écran, ou d'une de ses lignes. */
export const cheminApi = ({ service, module }: Pick<Ecran, "service" | "module">, suite = "") =>
  `gateway${suite && `/${suite}`}?service=${service}&module=${module}`;
