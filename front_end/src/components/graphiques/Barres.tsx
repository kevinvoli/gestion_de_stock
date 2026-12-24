type Barre = { cle: string | number; nom: React.ReactNode; valeur: number; texte: string; detail?: string };

/** Classement : une barre par ligne, avec son nom et sa valeur toujours visibles. */
export default function Barres({ barres, vide }: { barres: Barre[]; vide: string }) {
  if (barres.length === 0) return <p className="text-muted">{vide}</p>;
  const max = Math.max(...barres.map((b) => b.valeur), 1);
  return (
    <ul className="barres">
      {barres.map(({ cle, nom, valeur, texte, detail }) => (
        <li key={cle} title={detail}>
          <span className="barres-nom">{nom}</span>
          <span className="barres-valeur">
            <strong>{texte}</strong> {detail && <small className="text-muted">{detail}</small>}
          </span>
          <span className="barres-trait" style={{ width: `${Math.max(0, (valeur / max) * 100)}%` }} />
        </li>
      ))}
    </ul>
  );
}
