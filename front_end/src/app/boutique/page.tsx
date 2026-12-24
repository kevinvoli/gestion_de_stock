"use client";

import { useEffect, useMemo, useState } from "react";
import Photo from "@/components/boutique/Photo";
import { usePanier } from "@/components/boutique/panier";
import { messageErreur } from "@/hooks/useApi";
import { appelerApi } from "@/lib/api";
import { formaterMontant } from "@/lib/magasin";

type Produit = {
  id: number;
  nom: string;
  description: string | null;
  categorie: string | null;
  prix: number;
  imageUrl: string | null;
  disponible: boolean;
};

const PAR_PAGE = 24;

function Carte({ produit }: { produit: Produit }) {
  const { lignes, ajouter, changer } = usePanier();
  const { id, nom, description, prix, imageUrl, disponible } = produit;
  const quantite = lignes?.find((l) => l.id === id)?.quantite ?? 0;
  return (
    <article className={`b-carte ${disponible ? "" : "b-epuisee"}`}>
      <Photo nom={nom} imageUrl={imageUrl} />
      <h2>{nom}</h2>
      {description && <p>{description}</p>}
      <div className="b-achat">
        <strong>{formaterMontant(prix)}</strong>
        {!disponible ? (
          <span>Épuisé</span>
        ) : quantite === 0 ? (
          <button type="button" aria-label={`Ajouter ${nom} au panier`} onClick={() => ajouter({ id, nom, prix, imageUrl })}>
            Ajouter
          </button>
        ) : (
          <span className="b-quantite">
            <button type="button" aria-label={`Retirer un ${nom}`} onClick={() => changer(id, quantite - 1)}>
              −
            </button>
            <output>{quantite}</output>
            <button type="button" aria-label={`Ajouter un ${nom}`} onClick={() => changer(id, quantite + 1)}>
              +
            </button>
          </span>
        )}
      </div>
    </article>
  );
}

export default function Catalogue() {
  const [produits, setProduits] = useState<Produit[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("");
  const [visibles, setVisibles] = useState(PAR_PAGE);

  useEffect(() => {
    appelerApi<Produit[]>("boutique/produits")
      .then(setProduits)
      .catch((e) => setErreur(messageErreur(e)));
  }, []);

  const categories = useMemo(() => [...new Set((produits ?? []).flatMap((p) => p.categorie ?? []))].sort(), [produits]);
  const mots = recherche.trim().toLowerCase();
  const trouves = (produits ?? [])
    .filter((p) => (!categorie || p.categorie === categorie) && `${p.nom} ${p.description ?? ""}`.toLowerCase().includes(mots))
    // Les produits épuisés restent visibles, à la fin
    .sort((a, b) => Number(b.disponible) - Number(a.disponible));

  if (erreur) return <p role="alert">La boutique ne répond pas. Réessayez dans un instant. ({erreur})</p>;
  if (!produits) return <p>Chargement…</p>;
  if (produits.length === 0) return <p>Aucun produit en vente pour le moment. Revenez bientôt.</p>;

  return (
    <>
      <div className="b-filtres">
        <input
          type="search"
          placeholder="Chercher un produit"
          aria-label="Chercher un produit"
          value={recherche}
          onChange={(e) => {
            setRecherche(e.target.value);
            setVisibles(PAR_PAGE);
          }}
        />
        {categories.length > 1 && (
          <div className="b-categories" role="group" aria-label="Catégories">
            {["", ...categories].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={categorie === c}
                onClick={() => {
                  setCategorie(c);
                  setVisibles(PAR_PAGE);
                }}
              >
                {c || "Tout"}
              </button>
            ))}
          </div>
        )}
      </div>
      {trouves.length === 0 && <p>Aucun produit ne correspond à votre recherche.</p>}
      <div className="b-grille">
        {trouves.slice(0, visibles).map((produit) => (
          <Carte key={produit.id} produit={produit} />
        ))}
      </div>
      {trouves.length > visibles && (
        <button type="button" className="b-plus" onClick={() => setVisibles(visibles + PAR_PAGE)}>
          Voir plus de produits
        </button>
      )}
    </>
  );
}
