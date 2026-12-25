"use client";

import { useEffect, useState } from "react";
import type { Ligne } from "@/lib/ecrans";
import { magasinCourant } from "@/lib/magasin";

/** Lien de la boutique qui rattache les commandes à la campagne. */
export default function LienCampagne({ ligne }: { ligne: Ligne }) {
  const [origine, setOrigine] = useState("");
  useEffect(() => setOrigine(window.location.origin), []);

  return (
    <div className="form-group">
      <label htmlFor="lien">Lien à partager</label>
      <input id="lien" className="form-control" readOnly value={`${origine}${magasinCourant().lien(`?campagne=${ligne.id}`)}`} onFocus={(e) => e.target.select()} />
      <span className="help-block">
        À mettre dans votre profil TikTok ou à envoyer pendant le live : les commandes passées par ce lien sont comptées pour cette campagne.
        Le lien fonctionnera pour vos clients quand la boutique sera en ligne.
      </span>
    </div>
  );
}
