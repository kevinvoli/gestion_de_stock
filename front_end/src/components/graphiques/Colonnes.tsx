"use client";

import { useState } from "react";
import { formaterNombre } from "@/lib/format";

type Colonne = { cle: string; valeur: number; bulle: string };
type Props = {
  titre: string;
  colonnes: Colonne[];
  /** Repères sous l'axe : position de la colonne et texte */
  reperes: { position: number; texte: string }[];
};

/** Arrondit le haut de l'axe à 1, 2 ou 5 fois une puissance de dix, et reste pair pour un milieu entier. */
function hautAxe(max: number) {
  if (max <= 2) return 2;
  const puissance = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 6, 8, 10].map((n) => n * puissance).find((n) => n >= max) ?? max;
}

const graduation = (n: number) => (n >= 10000 ? n.toLocaleString("fr-FR", { notation: "compact" }) : formaterNombre(n));

/** Une série dans le temps. Passer sur une colonne montre sa valeur exacte. */
export default function Colonnes({ titre, colonnes, reperes }: Props) {
  const [survolee, setSurvolee] = useState<number | null>(null);
  const haut = hautAxe(Math.max(0, ...colonnes.map((c) => c.valeur)));
  const centre = (position: number) => ((position + 0.5) / colonnes.length) * 100;

  return (
    <div className="graphique" role="img" aria-label={titre}>
      <div className="graphique-axe" aria-hidden>
        {[haut, haut / 2, 0].map((n) => (
          <span key={n}>{graduation(n)}</span>
        ))}
      </div>
      <div className="graphique-zone" onPointerLeave={() => setSurvolee(null)}>
        {colonnes.map(({ cle, valeur }, i) => (
          <div
            key={cle}
            className={`graphique-colonne ${survolee === i ? "survolee" : ""}`}
            onPointerEnter={() => setSurvolee(i)}
            onPointerDown={() => setSurvolee(i)}
          >
            {/* Une petite vente reste visible à côté d'une très grande */}
            <span style={{ height: `${(valeur / haut) * 100}%`, minHeight: valeur > 0 ? 2 : 0 }} />
          </div>
        ))}
        {survolee !== null && colonnes[survolee] && (
          <div className="graphique-bulle" style={{ left: `clamp(80px, ${centre(survolee)}%, calc(100% - 80px))` }}>
            {colonnes[survolee].bulle}
          </div>
        )}
      </div>
      <div className="graphique-reperes" aria-hidden>
        {reperes.map(({ position, texte }) => (
          <span key={position} style={{ left: `${centre(position)}%` }}>
            {texte}
          </span>
        ))}
      </div>
    </div>
  );
}
