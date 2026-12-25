"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import CarteProduit from "@/components/boutique/CarteProduit";
import { baisse, useCatalogue, type Produit } from "@/components/boutique/catalogue";
import Engagements from "@/components/boutique/Engagements";
import Fil from "@/components/boutique/Fil";
import Icone from "@/components/boutique/Icone";
import { useMagasin } from "@/components/boutique/magasin";
import Vide from "@/components/boutique/Vide";
import Vitrine from "@/components/boutique/Vitrine";

const PAR_PAGE = 24;

const TRIS: Record<string, (a: Produit, b: Produit) => number> = {
  Nouveautés: (a, b) => b.id - a.id,
  "Meilleures ventes": (a, b) => (a.rangVente ?? 99) - (b.rangVente ?? 99),
  "Prix croissant": (a, b) => a.prix - b.prix,
  "Prix décroissant": (a, b) => b.prix - a.prix,
  "Plus grosses remises": (a, b) => baisse(b) - baisse(a),
};

const sansAccent = (texte: string) => texte.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function Liste({ categorie, recherche, promotions, favorisSeuls }: { categorie: string; recherche: string; promotions: boolean; favorisSeuls: boolean }) {
  const { lien, lienCategorie } = useMagasin();
  const { produits, erreur, categories, favoris } = useCatalogue();
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [enStock, setEnStock] = useState(false);
  const [tri, setTri] = useState("Nouveautés");
  const [visibles, setVisibles] = useState(PAR_PAGE);
  const [filtresOuverts, setFiltresOuverts] = useState(false);

  if (erreur) return <Vide titre="La boutique ne répond pas" texte={erreur} lien={lien()} action="Retour à l'accueil" alerte />;
  if (!produits) return <p className="b-attente">Chargement…</p>;

  const mots = sansAccent(recherche).split(/\s+/);
  const page = produits.filter(
    (p) =>
      (!categorie || p.categorie === categorie) &&
      (!promotions || p.ancienPrix) &&
      (!favorisSeuls || favoris.includes(p.id)) &&
      mots.every((mot) => sansAccent(`${p.nom} ${p.categorie ?? ""} ${p.description ?? ""}`).includes(mot)),
  );
  const trouves = page
    .filter((p) => (!min || p.prix >= Number(min)) && (!max || p.prix <= Number(max)) && (!enStock || p.disponible))
    // Les produits épuisés restent visibles, à la fin
    .sort((a, b) => Number(b.disponible) - Number(a.disponible) || TRIS[tri](a, b));

  const titre = recherche ? `« ${recherche} »` : favorisSeuls ? "Vos favoris" : promotions ? "Promotions" : categorie || "Tous les produits";
  const filtre = min || max || enStock;
  const effacer = () => {
    setMin("");
    setMax("");
    setEnStock(false);
  };
  return (
    <>
      <Fil page={titre} />
      <section className={`b-banniere ${promotions ? "b-banniere-pleine" : ""}`}>
        <div>
          <p className="b-accroche">{recherche ? "Votre recherche" : favorisSeuls ? "Gardés sur cet appareil" : "La boutique"}</p>
          <h1>{titre}</h1>
          <p>
            {page.length} produit{page.length > 1 && "s"}
          </p>
        </div>
        <Vitrine produits={page} />
      </section>

      <div className="b-liste">
        <aside className={filtresOuverts ? "b-ouvert" : undefined} id="filtres" aria-label="Filtres">
          <h2>Filtres</h2>
          {categories.length > 1 && (
            <div>
              <h3>Catégorie</h3>
              <ul>
                <li>
                  <Link href={lien("/produits")} aria-current={page.length === produits.length ? "page" : undefined}>
                    Toutes <span>{produits.length}</span>
                  </Link>
                </li>
                {categories.map((c) => (
                  <li key={c}>
                    <Link href={lienCategorie(c)} aria-current={c === categorie ? "page" : undefined}>
                      {c} <span>{produits.filter((p) => p.categorie === c).length}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h3>Prix</h3>
            <div className="b-prix-entre">
              <input type="number" min={0} placeholder="Min" aria-label="Prix minimum" value={min} onChange={(e) => setMin(e.target.value)} />
              –
              <input type="number" min={0} placeholder="Max" aria-label="Prix maximum" value={max} onChange={(e) => setMax(e.target.value)} />
            </div>
          </div>
          <div>
            <h3>Disponibilité</h3>
            <label>
              <input type="checkbox" checked={enStock} onChange={(e) => setEnStock(e.target.checked)} />
              En stock seulement
            </label>
          </div>
          {filtre && (
            <button type="button" className="b-bouton b-bouton-clair" onClick={effacer}>
              Effacer les filtres
            </button>
          )}
        </aside>

        <section aria-label="Produits">
          <div className="b-outils">
            <p role="status">
              <strong>{trouves.length}</strong> produit{trouves.length > 1 && "s"}
            </p>
            <button
              type="button"
              className="b-bouton b-bouton-clair b-ouvrir-filtres"
              aria-expanded={filtresOuverts}
              aria-controls="filtres"
              onClick={() => setFiltresOuverts(!filtresOuverts)}
            >
              <Icone nom="reglages" />
              Filtres
            </button>
            <select aria-label="Trier par" value={tri} onChange={(e) => setTri(e.target.value)}>
              {Object.keys(TRIS).map((nom) => (
                <option key={nom}>{nom}</option>
              ))}
            </select>
          </div>
          {trouves.length === 0 && (
            <div className="b-vide">
              <h2>{favorisSeuls && !filtre ? "Aucun favori pour l'instant" : "Aucun produit trouvé"}</h2>
              <p>
                {favorisSeuls && !filtre
                  ? "Touchez le cœur d'un produit pour le retrouver ici."
                  : "Essayez un autre mot ou d'autres filtres."}
              </p>
              <Link href={lien("/produits")} className="b-bouton" onClick={effacer}>
                Voir tous les produits
              </Link>
            </div>
          )}
          <div className="b-grille">
            {trouves.slice(0, visibles).map((produit) => (
              <CarteProduit key={produit.id} produit={produit} />
            ))}
          </div>
          {trouves.length > visibles && (
            <button type="button" className="b-bouton b-bouton-clair b-plus" onClick={() => setVisibles(visibles + PAR_PAGE)}>
              Voir plus de produits
            </button>
          )}
        </section>
      </div>
      <Engagements />
    </>
  );
}

export default function PageProduits() {
  const parametres = useSearchParams();
  // La clé remet les filtres à zéro quand on change de catégorie ou de recherche
  return (
    <Liste
      key={parametres.toString()}
      categorie={parametres.get("categorie") ?? ""}
      recherche={parametres.get("q") ?? ""}
      promotions={parametres.has("promotions")}
      favorisSeuls={parametres.has("favoris")}
    />
  );
}
