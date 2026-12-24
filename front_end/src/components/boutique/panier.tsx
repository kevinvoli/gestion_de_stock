"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Article = { id: number; nom: string; prix: number; imageUrl: string | null };
export type LignePanier = Article & { quantite: number };

const CLE_PANIER = "boutique-panier";
const CLE_CAMPAGNE = "boutique-campagne";

type Panier = {
  /** `null` tant que le panier gardé par le navigateur n'est pas lu */
  lignes: LignePanier[] | null;
  ajouter: (article: Article) => void;
  /** Une quantité de 0 retire l'article */
  changer: (id: number, quantite: number) => void;
  vider: () => void;
};

const Contexte = createContext<Panier | null>(null);

function lire(): LignePanier[] {
  try {
    const lignes = JSON.parse(localStorage.getItem(CLE_PANIER) ?? "[]");
    return Array.isArray(lignes) ? lignes : [];
  } catch {
    return [];
  }
}

/** Garde le panier dans le navigateur du client. Les prix affichés sont revérifiés par le serveur. */
export function PanierProvider({ children }: { children: React.ReactNode }) {
  const [lignes, setLignes] = useState<LignePanier[] | null>(null);

  useEffect(() => {
    setLignes(lire());
    // Le lien d'un live ou d'une publicité rattache la commande à sa campagne
    const campagne = new URLSearchParams(window.location.search).get("campagne");
    if (campagne && /^\d+$/.test(campagne)) localStorage.setItem(CLE_CAMPAGNE, campagne);
  }, []);

  useEffect(() => {
    if (lignes) localStorage.setItem(CLE_PANIER, JSON.stringify(lignes));
  }, [lignes]);

  const panier: Panier = {
    lignes,
    ajouter: (article) =>
      setLignes((ls) => {
        const actuelles = ls ?? [];
        const deja = actuelles.some((l) => l.id === article.id);
        return deja
          ? actuelles.map((l) => (l.id === article.id ? { ...l, ...article, quantite: l.quantite + 1 } : l))
          : [...actuelles, { ...article, quantite: 1 }];
      }),
    changer: (id, quantite) =>
      setLignes((ls) => (ls ?? []).flatMap((l) => (l.id !== id ? l : quantite > 0 ? { ...l, quantite } : []))),
    vider: () => {
      setLignes([]);
      localStorage.removeItem(CLE_CAMPAGNE);
    },
  };
  return <Contexte.Provider value={panier}>{children}</Contexte.Provider>;
}

export function usePanier() {
  const panier = useContext(Contexte);
  if (!panier) throw new Error("usePanier s'utilise dans PanierProvider");
  return panier;
}

export const lireCampagne = () => Number(localStorage.getItem(CLE_CAMPAGNE)) || null;
