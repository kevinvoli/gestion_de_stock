"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { messageErreur } from "@/hooks/useApi";
import { appelerApi } from "@/lib/api";
import { useMemoire } from "./useMemoire";

export type Produit = {
  id: number;
  nom: string;
  description: string | null;
  categorie: string | null;
  prix: number;
  /** Rempli seulement pendant une promotion */
  ancienPrix: number | null;
  /** 1 pour le plus vendu, `null` hors du classement */
  rangVente: number | null;
  imageUrl: string | null;
  disponible: boolean;
};

type Catalogue = {
  /** `null` pendant le chargement ; les produits épuisés sont à la fin */
  produits: Produit[] | null;
  erreur: string | null;
  categories: string[];
  favoris: number[];
  basculerFavori: (id: number) => void;
};

const Contexte = createContext<Catalogue | null>(null);

/** Lit les produits une seule fois pour toutes les pages de la boutique. */
export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const [produits, setProduits] = useState<Produit[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [favoris, changerFavoris] = useMemoire<number>("boutique-favoris");

  useEffect(() => {
    appelerApi<Produit[]>("boutique/produits")
      .then((liste) => setProduits(liste.sort((a, b) => Number(b.disponible) - Number(a.disponible) || b.id - a.id)))
      .catch((e) => setErreur(messageErreur(e)));
  }, []);

  const categories = useMemo(
    () => [...new Set((produits ?? []).flatMap((p) => p.categorie ?? []))].sort((a, b) => a.localeCompare(b, "fr")),
    [produits],
  );
  const basculerFavori = (id: number) => changerFavoris((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));

  return (
    <Contexte.Provider value={{ produits, erreur, categories, favoris: favoris ?? [], basculerFavori }}>{children}</Contexte.Provider>
  );
}

export function useCatalogue() {
  const catalogue = useContext(Contexte);
  if (!catalogue) throw new Error("useCatalogue s'utilise dans CatalogueProvider");
  return catalogue;
}

/** Baisse de prix en pourcentage entier, 0 sans promotion */
export const baisse = ({ prix, ancienPrix }: Produit) => (ancienPrix ? Math.round((1 - prix / ancienPrix) * 100) : 0);

export const lienCategorie = (categorie: string) => `/boutique/produits?categorie=${encodeURIComponent(categorie)}`;
