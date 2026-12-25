"use client";

import { useEffect, useState } from "react";

/** Champs moins courants : visibles sur ordinateur, repliés sur téléphone. Une erreur dedans les ouvre. */
export default function PlusDeDetails({ ouvrir = false, children }: { ouvrir?: boolean; children: React.ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  useEffect(() => setOuvert(window.innerWidth >= 768), []);
  useEffect(() => {
    if (ouvrir) setOuvert(true);
  }, [ouvrir]);

  return (
    <details className="plus-de-details" open={ouvert} onToggle={(e) => setOuvert(e.currentTarget.open)}>
      <summary>Plus de détails (facultatif)</summary>
      {children}
    </details>
  );
}
