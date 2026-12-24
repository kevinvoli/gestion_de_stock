import { COULEURS_LIVRAISON } from "@/lib/ecrans";
import { formaterDate } from "@/lib/format";
import type { Livraison } from "@/types/entites";

export default function HistoriqueLivraison({ ligne }: { ligne: Livraison }) {
  const evenements = [...(ligne.evenements ?? [])].sort((a, b) => a.id - b.id);
  return (
    <>
      {ligne.note && <p className="texte-saisi">{ligne.note}</p>}
      <h4>Étapes</h4>
      <ol className="etapes">
        {evenements.map(({ id, statut, date }) => (
          <li key={id}>
            <span className={`label label-${COULEURS_LIVRAISON[statut]}`}>{statut}</span> {formaterDate(date)}
          </li>
        ))}
      </ol>
    </>
  );
}
