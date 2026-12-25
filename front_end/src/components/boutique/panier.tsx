"use client";

import { createContext, useContext, useEffect } from "react";
import { useCatalogue } from "./catalogue";
import { useMagasin } from "./magasin";
import { useMemoire } from "./useMemoire";

export type Article = { id: number; nom: string; prix: number; imageUrl: string | null };
type LigneGardee = Article & { quantite: number };
export type LignePanier = LigneGardee & { disponible: boolean };

const cleCampagne = (slug: string) => `boutique-campagne-${slug}`;

type Panier = {
  /** `null` tant que le panier gardé par le navigateur n'est pas lu */
  lignes: LignePanier[] | null;
  nombre: number;
  total: number;
  ajouter: (article: Article, quantite?: number) => void;
  /** Une quantité de 0 retire l'article */
  changer: (id: number, quantite: number) => void;
  vider: () => void;
};

const Contexte = createContext<Panier | null>(null);

/** Garde le panier dans le navigateur du client. Le serveur revérifie les prix à la commande. */
export function PanierProvider({ children }: { children: React.ReactNode }) {
  const { slug } = useMagasin();
  const { produits } = useCatalogue();
  const [gardees, changerLignes] = useMemoire<LigneGardee>(`boutique-panier-${slug}`);

  useEffect(() => {
    // Le lien d'un live ou d'une publicité rattache la commande à sa campagne
    const campagne = new URLSearchParams(window.location.search).get("campagne");
    if (campagne && /^\d+$/.test(campagne)) localStorage.setItem(cleCampagne(slug), campagne);
  }, [slug]);

  // Un panier d'hier montre les prix d'aujourd'hui
  const lignes =
    gardees?.map((ligne) => {
      const actuel = produits?.find((p) => p.id === ligne.id);
      if (!actuel) return { ...ligne, disponible: !produits };
      const { nom, prix, imageUrl, disponible } = actuel;
      return { ...ligne, nom, prix, imageUrl, disponible };
    }) ?? null;

  const panier: Panier = {
    lignes,
    nombre: lignes?.reduce((somme, l) => somme + l.quantite, 0) ?? 0,
    total: lignes?.reduce((somme, l) => somme + l.prix * l.quantite, 0) ?? 0,
    ajouter: ({ id, nom, prix, imageUrl }, quantite = 1) =>
      changerLignes((ls) =>
        ls.some((l) => l.id === id)
          ? ls.map((l) => (l.id === id ? { ...l, quantite: l.quantite + quantite } : l))
          : [...ls, { id, nom, prix, imageUrl, quantite }],
      ),
    changer: (id, quantite) =>
      changerLignes((ls) => ls.flatMap((l) => (l.id !== id ? l : quantite > 0 ? { ...l, quantite } : []))),
    vider: () => {
      changerLignes(() => []);
      localStorage.removeItem(cleCampagne(slug));
    },
  };
  return <Contexte.Provider value={panier}>{children}</Contexte.Provider>;
}

export function usePanier() {
  const panier = useContext(Contexte);
  if (!panier) throw new Error("usePanier s'utilise dans PanierProvider");
  return panier;
}

export const lireCampagne = (slug: string) => Number(localStorage.getItem(cleCampagne(slug))) || null;
