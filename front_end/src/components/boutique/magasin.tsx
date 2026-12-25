"use client";

import { createContext, useContext, useMemo } from "react";
import { creerMagasin, type Magasin, type SiteBoutique } from "@/lib/magasin";

const Contexte = createContext<Magasin | null>(null);

/** Donne à toutes les pages du site le nom, la monnaie et les contacts de la boutique ouverte. */
export function MagasinProvider({ site, children }: { site: SiteBoutique; children: React.ReactNode }) {
  const magasin = useMemo(() => creerMagasin(site), [site]);
  return <Contexte.Provider value={magasin}>{children}</Contexte.Provider>;
}

export function useMagasin() {
  const magasin = useContext(Contexte);
  if (!magasin) throw new Error("useMagasin s'utilise dans MagasinProvider");
  return magasin;
}
