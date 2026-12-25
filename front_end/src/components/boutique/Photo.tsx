"use client";

import { useState } from "react";
import { adressePhoto } from "@/lib/api";

/** Photo du produit, ou son initiale s'il n'en a pas ou si l'image ne se charge pas. */
export default function Photo({ nom, imageUrl }: { nom: string; imageUrl: string | null }) {
  const [erreur, setErreur] = useState(false);
  if (!imageUrl || erreur) {
    return (
      <span className="b-photo b-photo-vide" aria-hidden>
        {nom.trim()[0]?.toUpperCase()}
      </span>
    );
  }
  // Les photos viennent de n'importe quel site : next/image demanderait la liste de ces sites
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="b-photo" src={adressePhoto(imageUrl)} alt="" loading="lazy" onError={() => setErreur(true)} />;
}
