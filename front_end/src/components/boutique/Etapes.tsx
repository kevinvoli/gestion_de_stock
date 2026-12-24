import Icone from "./Icone";

const ETAPES = ["Panier", "Coordonnées", "Confirmation"];

/** Où en est le client dans sa commande ; `etape` va de 1 à 3 */
export default function Etapes({ etape }: { etape: number }) {
  return (
    <ol className="b-etapes" aria-label="Étapes de la commande">
      {ETAPES.map((nom, i) => (
        <li key={nom} className={i + 1 < etape ? "b-faite" : undefined} aria-current={i + 1 === etape ? "step" : undefined}>
          <span>{i + 1 < etape ? <Icone nom="coche" /> : i + 1}</span>
          {nom}
        </li>
      ))}
    </ol>
  );
}
