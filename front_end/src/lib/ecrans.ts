import type * as E from "@/types/entites";
import { formaterDate, formaterNombre } from "./format";

/** Une ligne renvoyée par l'API. */
export type Ligne = { id: number };

export type Colonne<T> = {
  titre: string;
  valeur?: (ligne: T) => string | number | null | undefined;
  /** Affiche le nom de la ligne n° `id` d'un autre écran */
  relation?: { ecran: string; id: (ligne: T) => number | null };
  /** Couleur AdminLTE : success, danger, warning, info, default */
  couleur?: (ligne: T) => string | undefined;
};

export type Champ = {
  nom: string;
  libelle: string;
  type?: "texte" | "long" | "nombre" | "email" | "motdepasse" | "date";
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
  /** Nom d'une ligne, pour les listes de choix et les confirmations */
  nomLigne: (ligne: T) => string;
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

const COULEURS_STATUT = { "en attente": "warning", "validée": "success", "annulée": "default" };

const nomRangement = (r: E.Rangement) => (r.rayon ? `${r.rayon.nom} / ${r.nom}` : r.nom);

const tiers = (titre: string, module: string) =>
  ecran<E.Tiers>({
    titre,
    service: "ServiceCommande",
    module,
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
const RESTAURABLES = [
  "produit", "categorie", "entrepot", "rayon", "rangement", "mouvementsStock", "client", "fournisseur", "commande", "notification",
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

/** Tous les écrans de gestion. La clé est l'adresse de la page. */
export const ECRANS: Record<string, Ecran> = {
  "Stock/Produits": ecran<E.Produit>({
    titre: "Produits",
    service: "ServiceStock",
    module: "produit",
    nomLigne: (l) => l.nom,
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
    ],
    champs: [
      NOM,
      DESCRIPTION,
      { nom: "categorieId", libelle: "Catégorie", relation: "Stock/categories_produits" },
      {
        nom: "stockActuel",
        libelle: "Stock de départ",
        type: "nombre",
        min: 0,
        creationSeulement: true,
        aide: "Ensuite, le stock change avec les mouvements et les commandes validées.",
      },
      { nom: "seuilAlerte", libelle: "Seuil d'alerte", type: "nombre", min: 0 },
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
    nomLigne: (l) => `commande n° ${l.id}`,
    colonnes: [
      { titre: "Date", valeur: (l) => formaterDate(l.date) },
      { titre: "Type", valeur: (l) => l.typeCommande },
      { titre: "Client ou fournisseur", valeur: (l) => (l.client ?? l.fournisseur)?.nom },
      { titre: "Lignes", valeur: (l) => l.details.length },
      { titre: "Total", valeur: (l) => formaterNombre(l.details.reduce((t, d) => t + d.quantite * d.prixUnitaire, 0)) },
      { titre: "Statut", valeur: (l) => l.statut, couleur: (l) => COULEURS_STATUT[l.statut] },
    ],
    champs: [], // Formulaire particulier : components/crud/FormulaireCommande.tsx
    modifiable: (l) => l.statut === "en attente",
    supprimable: (l) => l.statut !== "validée",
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
  "commandes/clients": tiers("Clients", "client"),
  "commandes/fournisseurs": tiers("Fournisseurs", "fournisseur"),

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
      { titre: "Email", valeur: (l) => l.email },
      { titre: "Rôle", valeur: (l) => l.role?.nom ?? "Aucun", couleur: (l) => (l.role ? undefined : "warning") },
    ],
    champs: [
      { nom: "name", libelle: "Nom", min: 3, max: 100 },
      { nom: "email", libelle: "Email", type: "email", max: 100 },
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

/** Nombre de lignes que l'API donne au plus pour un écran `parLots`. */
export const TAILLE_LOT = 1000;

export const MENU = [
  {
    titre: "Stock",
    icone: "cubes",
    ecrans: ["Stock/Produits", "Stock/categories_produits", "Stock/mouvements_stock", "Stock/stock_par_rangement", "Stock/entrepots", "Stock/rayons", "Stock/rangements"],
  },
  {
    titre: "Commandes",
    icone: "shopping-cart",
    ecrans: ["commandes/commandes", "commandes/details_commandes", "commandes/clients", "commandes/fournisseurs"],
  },
  { titre: "Notifications", icone: "bell-o", ecrans: ["notification/notification"] },
  {
    titre: "Administration",
    icone: "users",
    ecrans: ["administration/users", "administration/role", "administration/permission", "administration/ressource"],
  },
  { titre: "Journaux", icone: "history", ecrans: ["logs/userLogs", "logs/journals", "logs/corbeille"] },
];

/** Adresse dans la gateway d'un écran, ou d'une de ses lignes. */
export const cheminApi = ({ service, module }: Pick<Ecran, "service" | "module">, suite = "") =>
  `gateway${suite && `/${suite}`}?service=${service}&module=${module}`;
