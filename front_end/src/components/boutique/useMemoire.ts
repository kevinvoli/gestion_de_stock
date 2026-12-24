import { useEffect, useState } from "react";

function lire<T>(cle: string): T[] {
  try {
    const valeur = JSON.parse(localStorage.getItem(cle) ?? "[]");
    return Array.isArray(valeur) ? valeur : [];
  } catch {
    return [];
  }
}

/** Liste gardée dans le navigateur du client ; `null` tant qu'elle n'est pas lue. */
export function useMemoire<T>(cle: string) {
  const [liste, setListe] = useState<T[] | null>(null);

  useEffect(() => setListe(lire<T>(cle)), [cle]);

  useEffect(() => {
    if (liste) localStorage.setItem(cle, JSON.stringify(liste));
  }, [cle, liste]);

  return [liste, (changer: (actuelle: T[]) => T[]) => setListe((l) => changer(l ?? []))] as const;
}
