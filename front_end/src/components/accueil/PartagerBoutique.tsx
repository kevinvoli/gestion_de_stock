"use client";

import { useState } from "react";
import { magasinCourant, surCetOrdinateur } from "@/lib/magasin";

/** Ouvre le partage du téléphone (WhatsApp, TikTok, SMS…), ou copie le lien sur ordinateur. */
export default function PartagerBoutique({ className, children }: { className: string; children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);

  async function partager() {
    const { nom, lien } = magasinCourant();
    const url = window.location.origin + lien();
    try {
      if (navigator.share) await navigator.share({ title: nom, text: `Découvrez ma boutique « ${nom} »`, url });
      else {
        await navigator.clipboard.writeText(url);
        setMessage(surCetOrdinateur() ? "Lien copié. Il marchera pour vos clients quand l'application sera en ligne." : "Lien copié.");
      }
    } catch (erreur) {
      // Fermer la fenêtre de partage sans rien choisir n'est pas une erreur
      if (!(erreur instanceof DOMException && erreur.name === "AbortError")) setMessage(`Voici le lien à copier : ${url}`);
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={partager}>
        {children}
      </button>
      {message && (
        <p className="message-partage" role="status">
          {message}
        </p>
      )}
    </>
  );
}
