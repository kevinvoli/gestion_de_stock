export type Categorie = { id: number; nom: string; description: string | null; parentId: number | null; parent: Categorie | null };
export type Produit = {
  id: number;
  nom: string;
  description: string | null;
  categorieId: number;
  categorie?: Categorie | null;
  stockActuel: number;
  seuilAlerte: number;
  prixVente: number | null;
  ancienPrix: number | null;
  prixAchat: number | null;
  enVente: boolean;
  imageUrl: string | null;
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
export type Canal = "magasin" | "tiktok" | "whatsapp" | "facebook" | "instagram" | "site" | "telephone" | "autre";
export type Client = Tiers & {
  telephone: string | null;
  email: string | null;
  canal: Canal | null;
  note: string | null;
  nombreAchats: number;
  dernierAchat: string | null;
  segment: "prospect" | "récent" | "fidèle" | "inactif";
};
export type ResumeClient = Client & {
  totalAchats: number;
  reste: number;
  commandes: Pick<Commande, "id" | "date" | "statut" | "total" | "reste">[];
  interactions: Interaction[];
};
export type Interaction = {
  id: number;
  clientId: number;
  client?: Tiers | null;
  type: string;
  contenu: string;
  date: string;
  dateRelance: string | null;
  relanceFaite: boolean;
};
export type Campagne = {
  id: number;
  nom: string;
  type: string;
  canal: Canal;
  depense: number;
  vues: number | null;
  dateDebut: string;
  dateFin: string | null;
};
export type Paiement = {
  id: number;
  commandeId: number;
  commande?: CommandeLiee | null;
  type: "paiement" | "remboursement";
  montant: number;
  moyen: string;
  reference: string | null;
  date: string;
};
export type StatutLivraison = "prévue" | "en cours" | "livrée" | "échouée";
export type EvenementLivraison = { id: number; statut: StatutLivraison; date: string };
export type Livraison = {
  id: number;
  commandeId: number;
  commande?: CommandeLiee | null;
  statut: StatutLivraison;
  transporteur: string | null;
  numeroSuivi: string | null;
  adresse: string | null;
  datePrevue: string | null;
  dateLivraison: string | null;
  cout: number;
  note: string | null;
  evenements?: EvenementLivraison[];
};
/** Commande jointe à un paiement ou à une livraison */
export type CommandeLiee = Pick<Commande, "id" | "typeCommande" | "statut"> & { client: Tiers | null; fournisseur: Tiers | null };
export type DetailCommande = { id: number; commandeId: number; produitId: number; quantite: number; prixUnitaire: number };
export type Commande = {
  id: number;
  typeCommande: "achat" | "vente";
  date: string;
  statut: "en attente" | "validée" | "annulée" | "retournée";
  clientId: number | null;
  client: Client | null;
  fournisseurId: number | null;
  fournisseur: Tiers | null;
  canal: Canal | null;
  campagneId: number | null;
  campagne: Campagne | null;
  remise: number;
  fraisLivraison: number;
  note: string | null;
  codeSuivi: string | null;
  details: DetailCommande[];
  paiements: Paiement[];
  livraisons: Livraison[];
  total: number;
  paye: number;
  /** À payer ; négatif quand il faut rembourser */
  reste: number;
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

type ChiffresPeriode = {
  ca: number;
  nombreVentes: number;
  panierMoyen: number;
  marge: number;
  tauxMarge: number | null;
  caSansCout: number;
  tauxAnnulation: number | null;
  tauxRetour: number | null;
  acheteurs: number;
  nouveauxClients: number;
  tauxFidelite: number | null;
  livrees: number;
  echouees: number;
  tauxLivraison: number | null;
  delaiLivraisonHeures: number | null;
  coutLivraisons: number;
};
export type Indicateurs = {
  jours: number;
  debut: string;
  fin: string;
  actuel: ChiffresPeriode;
  precedent: ChiffresPeriode;
  parJour: { jour: string; nombre: number; ca: number }[];
  parCanal: { canal: Canal | null; nombre: number; ca: number }[];
  parHeure: { heure: number; nombre: number }[];
  topProduits: { id: number; nom: string; quantite: number; ca: number }[];
  aCommander: { id: number; nom: string; stock: number; joursRestants: number }[];
  dormants: { id: number; nom: string; stock: number; valeur: number }[];
  stock: { valeur: number; sansPrixAchat: number; ruptures: number };
  campagnes: {
    id: number;
    nom: string;
    type: string;
    canal: Canal;
    depense: number;
    ca: number;
    nombre: number;
    vues: number | null;
    roas: number | null;
    coutParVente: number | null;
    ventesPour1000Vues: number | null;
  }[];
  impayes: { nombre: number; montant: number };
  livraisons: { sortantes: number; entrantes: number; enRetard: number };
};

export type Boutique = {
  id: number;
  slug: string;
  nom: string;
  adresse: string | null;
  responsable: string | null;
  telephone: string | null;
  /** Ce que la personne a écrit en demandant sa boutique */
  message: string | null;
  statut: "demandée" | "invitée" | "préparation" | "active" | "suspendue";
  codeExpire: string | null;
  createdAt: string;
};
