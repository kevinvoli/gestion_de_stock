"use client";

import { useEffect, useState } from "react";

/** Événement de Chrome sur Android et ordinateur, absent des types de TypeScript */
type DemandeInstallation = Event & { prompt: () => Promise<unknown> };

let demande: DemandeInstallation | null = null;
const abonnes = new Set<() => void>();
if (typeof window !== "undefined") {
  // Chrome ne prévient qu'une fois, souvent avant l'affichage de la page : on garde sa demande
  window.addEventListener("beforeinstallprompt", (evenement) => {
    evenement.preventDefault();
    demande = evenement as DemandeInstallation;
    abonnes.forEach((prevenir) => prevenir());
  });
}

/** Bouton « Installer » ; invisible si l'application est déjà installée ou si le navigateur ne le permet pas. */
export default function InstallerApplication() {
  const [possible, setPossible] = useState(false);

  useEffect(() => {
    const actualiser = () => setPossible(!!demande);
    actualiser();
    abonnes.add(actualiser);
    // Affiche une page claire quand le téléphone n'a plus de réseau
    navigator.serviceWorker?.register("/application.js").catch(() => {});
    return () => void abonnes.delete(actualiser);
  }, []);

  if (!possible) return null;
  return (
    <div className="installer">
      <p>Mettez votre boutique sur l&apos;écran de votre téléphone, comme une application.</p>
      <button
        type="button"
        className="btn btn-success"
        onClick={async () => {
          await demande?.prompt();
          demande = null; // Chrome n'accepte qu'un appel par demande
          setPossible(false);
        }}
      >
        <i className="fa fa-download" aria-hidden /> Installer
      </button>
    </div>
  );
}
