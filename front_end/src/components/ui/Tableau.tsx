"use client";

import { useState } from "react";

const PAR_PAGE = 20;

type Props<T> = {
  titre?: string;
  colonnes: string[];
  lignes: T[] | null;
  erreur: string | null;
  /** Texte dans lequel la recherche regarde */
  texte: (ligne: T) => string;
  /** Une balise <tr> par ligne */
  children: (ligne: T) => React.ReactNode;
  boutons?: React.ReactNode;
};

/** Tableau avec recherche et pagination. */
export default function Tableau<T>({ titre = "Liste", colonnes, lignes, erreur, texte, children, boutons }: Props<T>) {
  const [recherche, setRecherche] = useState("");
  const [pageVoulue, setPage] = useState(0);

  const mots = recherche.trim().toLowerCase();
  const trouvees = (lignes ?? []).filter((ligne) => !mots || texte(ligne).toLowerCase().includes(mots));
  const pages = Math.max(1, Math.ceil(trouvees.length / PAR_PAGE));
  const page = Math.min(pageVoulue, pages - 1);

  const vide = erreur ? null : lignes === null ? "Chargement…" : trouvees.length === 0 ? "Aucun résultat" : null;

  return (
    <div className="box">
      <div className="box-header entete-tableau">
        <h3 className="box-title">
          {titre} {lignes && <small>({trouvees.length})</small>}
        </h3>
        <div className="outils-tableau">
          <input
            type="search"
            className="form-control input-sm"
            placeholder="Rechercher"
            aria-label="Rechercher"
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
              setPage(0);
            }}
          />
          {boutons}
        </div>
      </div>
      <div className="box-body table-responsive no-padding">
        <table className="table table-hover">
          <thead>
            <tr>
              {colonnes.map((colonne) => (
                <th key={colonne}>{colonne}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {trouvees.slice(page * PAR_PAGE, (page + 1) * PAR_PAGE).map(children)}
            {vide && (
              <tr>
                <td colSpan={colonnes.length} className="text-muted">
                  {vide}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="box-footer entete-tableau">
          <button type="button" className="btn btn-default btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
            Précédent
          </button>
          <span>
            Page {page + 1} sur {pages}
          </span>
          <button type="button" className="btn btn-default btn-sm" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>
            Suivant
          </button>
        </div>
      )}
    </div>
  );
}
