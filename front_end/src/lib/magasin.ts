import { formaterNombre } from "./format";

/** Réglages du magasin, à changer dans front_end/.env */
export const NOM_MAGASIN = process.env.NEXT_PUBLIC_NOM_MAGASIN || "Notre boutique";
const DEVISE = process.env.NEXT_PUBLIC_DEVISE || "FCFA";
const INDICATIF = process.env.NEXT_PUBLIC_INDICATIF || "225";

export const formaterMontant = (montant: number) => `${formaterNombre(montant)} ${DEVISE}`;

/** Ouvre WhatsApp avec un message prêt ; c'est la personne qui l'envoie. */
export function lienWhatsapp(telephone: string, message: string) {
  const numero = telephone.startsWith("+") ? telephone.slice(1) : `${INDICATIF}${telephone}`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
}

/** Adresse de suivi à donner au client, ou `null` tant que l'application n'est joignable que sur ce PC. */
export function lienSuivi(codeSuivi: string) {
  const { origin, hostname } = window.location;
  return ["localhost", "127.0.0.1"].includes(hostname) ? null : `${origin}/boutique/suivi/${codeSuivi}`;
}

/** Moyens de joindre le magasin ; seuls ceux qui sont remplis dans front_end/.env s'affichent. */
const TELEPHONE_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP?.replace(/[^\d+]/g, "");
export const contacterMagasin = (message: string) => (TELEPHONE_WHATSAPP ? lienWhatsapp(TELEPHONE_WHATSAPP, message) : null);
export const RESEAUX = [
  { nom: "TikTok" as const, lien: process.env.NEXT_PUBLIC_TIKTOK },
  { nom: "Facebook" as const, lien: process.env.NEXT_PUBLIC_FACEBOOK },
  { nom: "Instagram" as const, lien: process.env.NEXT_PUBLIC_INSTAGRAM },
].filter(({ lien }) => lien?.startsWith("https://"));
