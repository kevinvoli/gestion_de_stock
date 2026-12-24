export type Categorie = { id: number; nom: string; description: string | null; parentId: number | null; parent: Categorie | null };
export type Produit = {
  id: number;
  nom: string;
  description: string | null;
  categorieId: number;
  categorie?: Categorie | null;
  stockActuel: number;
  seuilAlerte: number;
};
export type Entrepot = { id: number; nom: string; adresse: string | null };
export type Rayon = { id: number; nom: string; entrepotId: number; entrepot?: Entrepot | null };
export type Rangement = { id: number; nom: string; rayonId: number; rayon?: Rayon | null };
export type Mouvement = {
  id: number;
  typeMouvement: "entrée" | "sortie";
  quantite: number;
  date: string;
  produitId: number;
  produit?: Produit | null;
  rangementId: number | null;
  rangement?: Rangement | null;
  /** Rempli quand le mouvement vient d'une commande validée */
  commandeId: number | null;
  /** Rempli quand le mouvement fait partie d'un transfert entre rangements */
  transfertId: string | null;
};
export type StockRangement = { id: number; produit: Produit | null; rangement: Rangement | null; quantite: number };

export type Tiers = { id: number; nom: string; adresse: string | null; contact: string | null };
export type DetailCommande = { id: number; commandeId: number; produitId: number; quantite: number; prixUnitaire: number };
export type Commande = {
  id: number;
  typeCommande: "achat" | "vente";
  date: string;
  statut: "en attente" | "validée" | "annulée";
  clientId: number | null;
  client: Tiers | null;
  fournisseurId: number | null;
  fournisseur: Tiers | null;
  details: DetailCommande[];
};

export type Notification = {
  id: number;
  typeNotification: string;
  message: string;
  produitId: number | null;
  userId: number | null;
  dateEnvoi: string;
  status: "lu" | "non-lu";
};

export type Permission = { id: number; nom: string; module: string; action: string };
export type Role = { id: number; nom: string; description: string | null; permissions: Permission[] };
export type Ressource = { id: number; nom: string; serviceName: string; permission: Permission[] };
export type Utilisateur = { id: number; name: string; email: string; roleId: number | null; role: Role | null };

export type Log = { id: number; userId: number | null; typeAction: string; module: string; description: string; dateAction: string };
export type ElementCorbeille = { id: number; typeElement: string | null; contenu: string | null; dateSuppression: string | null };
export type AppelService = {
  id: number;
  date: string;
  statut: string;
  tempsReponse: string;
  serviceCible2: { nom: string } | null;
};
