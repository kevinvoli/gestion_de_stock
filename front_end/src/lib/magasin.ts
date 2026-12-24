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
