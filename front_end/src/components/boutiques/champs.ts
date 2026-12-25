import type { Champ } from "@/lib/ecrans";

/** Informations d'une boutique, les mêmes de la demande jusqu'à la validation */
export const NOM_BOUTIQUE: Champ = { nom: "nom", libelle: "Nom de la boutique", min: 2, max: 60 };
export const ADRESSE: Champ = { nom: "adresse", libelle: "Adresse", max: 255, facultatif: true, aide: "Ville, commune, quartier." };
export const RESPONSABLE: Champ = { nom: "responsable", libelle: "Nom de la personne", min: 3, max: 100 };
export const TELEPHONE: Champ = { nom: "telephone", libelle: "Téléphone", type: "telephone", max: 20 };
