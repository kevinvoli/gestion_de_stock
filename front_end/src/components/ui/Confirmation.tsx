"use client";

import { useEffect } from "react";

type Props = { titre: string; texte: string; bouton: string; enCours: boolean; onConfirmer: () => void; onFermer: () => void };

export default function Confirmation({ titre, texte, bouton, enCours, onConfirmer, onFermer }: Props) {
  useEffect(() => {
    const fermer = (e: KeyboardEvent) => e.key === "Escape" && onFermer();
    window.addEventListener("keydown", fermer);
    return () => window.removeEventListener("keydown", fermer);
  }, [onFermer]);

  return (
    <div className="modal fond-modal" role="dialog" aria-modal="true" aria-label={titre}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h4 className="modal-title">{titre}</h4>
          </div>
          <div className="modal-body">
            <p>{texte}</p>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-default pull-left" onClick={onFermer} autoFocus>
              Retour
            </button>
            <button type="button" className="btn btn-danger" onClick={onConfirmer} disabled={enCours}>
              {bouton}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
