import { formaterNombre } from "./format";

/** Ce que chaque boutique choisit dans « Ma boutique ». Un champ vide prend la valeur par défaut. */
export type Reglages = {
  nom?: string | null;
  slogan?: string | null;
  presentation?: string | null;
  logoUrl?: string | null;
  banniereUrl?: string | null;
  couleur?: string | null;
  devise?: string | null;
  indicatif?: string | null;
  whatsapp?: string | null;
  tiktok?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  adresse?: string | null;
};

/** Réponse de l'API pour le site d'une boutique */
export type SiteBoutique = Reglages & { slug: string; principale: boolean; nomParDefaut: string };

/** Couleurs proposées : le blanc y reste lisible, et elles restent lisibles sur le blanc. */
export const COULEURS = [
  { nom: "Rouge", valeur: "#c8000a" },
  { nom: "Rose", valeur: "#b81361" },
  { nom: "Violet", valeur: "#6a1b9a" },
  { nom: "Bleu", valeur: "#1257b0" },
  { nom: "Turquoise", valeur: "#00695c" },
  { nom: "Vert", valeur: "#1b6b34" },
  { nom: "Orange", valeur: "#b03f00" },
  { nom: "Marron", valeur: "#6d4433" },
  { nom: "Noir", valeur: "#222222" },
];
export const COULEUR_PAR_DEFAUT = COULEURS[0].valeur;

/** Réglages écrits dans front_end/.env avant l'écran « Ma boutique » : ils ne valent que pour la boutique principale. */
const ANCIENS_REGLAGES: Reglages = {
  nom: process.env.NEXT_PUBLIC_NOM_MAGASIN,
  devise: process.env.NEXT_PUBLIC_DEVISE,
  indicatif: process.env.NEXT_PUBLIC_INDICATIF,
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP?.replace(/[^\d+]/g, ""),
  tiktok: process.env.NEXT_PUBLIC_TIKTOK,
  facebook: process.env.NEXT_PUBLIC_FACEBOOK,
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM,
};

const RESEAUX = [
  { nom: "TikTok", cle: "tiktok" },
  { nom: "Facebook", cle: "facebook" },
  { nom: "Instagram", cle: "instagram" },
] as const;

/** Nom, monnaie, couleur et contacts d'une boutique, prêts à afficher. */
export function creerMagasin({ slug, principale, nomParDefaut, ...choisis }: SiteBoutique) {
  const choix = (cle: keyof Reglages) => choisis[cle] || (principale && ANCIENS_REGLAGES[cle]) || null;
  const nom = choix("nom") ?? nomParDefaut;
  const devise = choix("devise") ?? "FCFA";
  const indicatif = choix("indicatif") ?? "225";
  const whatsapp = choix("whatsapp");
  const lien = (page = "") => `/boutique/${slug}${page}`;
  /** Ouvre WhatsApp avec un message prêt ; c'est la personne qui l'envoie. */
  const lienWhatsapp = (telephone: string, message: string) => {
    const numero = telephone.startsWith("+") ? telephone.slice(1) : `${indicatif}${telephone}`;
    return `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
  };

  return {
    slug,
    nom,
    devise,
    indicatif,
    couleur: choix("couleur") ?? COULEUR_PAR_DEFAUT,
    slogan: choix("slogan"),
    presentation: choix("presentation"),
    logoUrl: choix("logoUrl"),
    banniereUrl: choix("banniereUrl"),
    adresse: choix("adresse"),
    whatsapp,
    reseaux: RESEAUX.flatMap(({ nom, cle }) => {
      const lien = choix(cle);
      return lien?.startsWith("https://") ? [{ nom, lien }] : [];
    }),
    montant: (valeur: number) => `${formaterNombre(valeur)} ${devise}`,
    lienWhatsapp,
    /** Message au magasin, ou `null` s'il n'a pas donné de numéro */
    contacter: (message: string) => (whatsapp ? lienWhatsapp(whatsapp, message) : null),
    /** Adresse d'une page du site de cette boutique */
    lien,
    lienCategorie: (categorie: string) => lien(`/produits?categorie=${encodeURIComponent(categorie)}`),
  };
}

export type Magasin = ReturnType<typeof creerMagasin>;

/*
 * Espace de gestion : une page ouverte n'y montre qu'une boutique, celle du compte connecté.
 * Elle est choisie une fois par components/layout/Cadre.tsx, avant l'affichage du contenu et
 * jamais sur le serveur, où plusieurs boutiques se partagent le même programme.
 * Le site des clients utilise useMagasin().
 */
let courant = creerMagasin({ slug: "principale", principale: false, nomParDefaut: "Ma boutique" });

export function choisirMagasin(magasin: Magasin) {
  if (typeof window !== "undefined") courant = magasin;
}

export const magasinCourant = () => courant;
export const formaterMontant = (montant: number) => courant.montant(montant);
export const lienWhatsapp = (telephone: string, message: string) => courant.lienWhatsapp(telephone, message);

/** L'application n'est pas encore en ligne : un lien vers elle ne s'ouvrirait pas chez quelqu'un d'autre. */
export const surCetOrdinateur = () => ["localhost", "127.0.0.1"].includes(window.location.hostname);

/** Adresse de suivi à donner au client, ou `null` tant que l'application n'est joignable que sur ce PC. */
export const lienSuivi = (codeSuivi: string) =>
  surCetOrdinateur() ? null : `${window.location.origin}${courant.lien(`/suivi/${codeSuivi}`)}`;
