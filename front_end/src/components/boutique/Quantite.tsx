import Icone from "./Icone";

type Props = { nom: string; quantite: number; min?: number; onChange: (quantite: number) => void };

export default function Quantite({ nom, quantite, min = 0, onChange }: Props) {
  return (
    <span className="b-quantite">
      <button type="button" aria-label={`Retirer un ${nom}`} disabled={quantite <= min} onClick={() => onChange(quantite - 1)}>
        <Icone nom="moins" />
      </button>
      <output>{quantite}</output>
      <button type="button" aria-label={`Ajouter un ${nom}`} onClick={() => onChange(quantite + 1)}>
        <Icone nom="plus" />
      </button>
    </span>
  );
}
