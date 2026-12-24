import Link from "next/link";

/** Fil d'Ariane : les pages parentes, puis la page ouverte */
export default function Fil({ parents = [], page }: { parents?: { nom: string; lien: string }[]; page: string }) {
  return (
    <nav className="b-fil" aria-label="Fil d'Ariane">
      <ol>
        {[{ nom: "Accueil", lien: "/boutique" }, ...parents].map(({ nom, lien }) => (
          <li key={lien}>
            <Link href={lien}>{nom}</Link>
          </li>
        ))}
        <li aria-current="page">{page}</li>
      </ol>
    </nav>
  );
}
