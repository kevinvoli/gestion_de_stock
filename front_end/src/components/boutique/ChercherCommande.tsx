"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMagasin } from "./magasin";

/** Ouvre le suivi à partir du code reçu, ou du lien entier s'il est collé */
export default function ChercherCommande() {
  const router = useRouter();
  const { lien } = useMagasin();
  const [erreur, setErreur] = useState(false);

  function chercher(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const saisie = String(new FormData(e.currentTarget).get("code"));
    const code = saisie.trim().match(/(?:^|\/)([\w-]{12})\/?$/)?.[1];
    setErreur(!code);
    if (code) router.push(lien(`/suivi/${code}`));
  }

  return (
    <form onSubmit={chercher}>
      <div className="b-champ-bouton">
        <input name="code" aria-label="Code ou lien de suivi" placeholder="Code ou lien de suivi" autoComplete="off" required aria-invalid={erreur} />
        <button type="submit" className="b-bouton">
          Suivre
        </button>
      </div>
      {erreur && (
        <p className="b-erreur" role="alert">
          Ce code n&apos;est pas complet : il a 12 caractères.
        </p>
      )}
    </form>
  );
}
