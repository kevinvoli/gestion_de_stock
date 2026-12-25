"use client";

import { useMagasin } from "./magasin";

export default function Prix({ prix, ancienPrix }: { prix: number; ancienPrix: number | null }) {
  const { montant } = useMagasin();
  return (
    <span className="b-prix">
      <strong>{montant(prix)}</strong>
      {ancienPrix && (
        <s>
          <span className="sr-only">au lieu de </span>
          {montant(ancienPrix)}
        </s>
      )}
    </span>
  );
}
