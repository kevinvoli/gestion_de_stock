"use client";

import { useCatalogue } from "./catalogue";
import Icone from "./Icone";

export default function Favori({ id, nom }: { id: number; nom: string }) {
  const { favoris, basculerFavori } = useCatalogue();
  return (
    <button
      type="button"
      className="b-favori"
      aria-label={`Garder ${nom} en favori`}
      aria-pressed={favoris.includes(id)}
      onClick={() => basculerFavori(id)}
    >
      <Icone nom="coeur" />
    </button>
  );
}
