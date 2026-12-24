import type { Colonne, Ligne } from "@/lib/ecrans";
import { ECRANS } from "@/lib/ecrans";

/** Lignes des écrans liés, par clé d'écran */
export type Relations = Record<string, Ligne[] | null>;

/** Texte affiché dans une colonne ; sert aussi à la recherche. */
export function texteColonne(colonne: Colonne<Ligne>, ligne: Ligne, relations: Relations) {
  if (!colonne.relation) return String(colonne.valeur?.(ligne) ?? "");
  const { ecran, id } = colonne.relation;
  const numero = id(ligne);
  const liee = relations[ecran]?.find((l) => l.id === numero);
  return liee ? ECRANS[ecran].nomLigne(liee) : numero ? `n° ${numero}` : "";
}

export default function Valeur({ colonne, ligne, relations }: { colonne: Colonne<Ligne>; ligne: Ligne; relations: Relations }) {
  const texte = texteColonne(colonne, ligne, relations);
  const couleur = colonne.couleur?.(ligne);
  return couleur ? <span className={`label label-${couleur}`}>{texte}</span> : <>{texte}</>;
}
