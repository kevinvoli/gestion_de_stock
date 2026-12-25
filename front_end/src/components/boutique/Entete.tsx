"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { adressePhoto } from "@/lib/api";
import { useCatalogue } from "./catalogue";
import Icone from "./Icone";
import { useMagasin } from "./magasin";
import { usePanier } from "./panier";

export default function Entete() {
  const { nom, logoUrl, lien, lienCategorie } = useMagasin();
  const router = useRouter();
  const page = usePathname();
  const parametres = useSearchParams();
  const { produits, categories, favoris } = useCatalogue();
  const { nombre } = usePanier();
  const recherche = parametres.get("q") ?? "";
  const promotions = produits?.some((p) => p.ancienPrix);

  const adresse = parametres.size ? `${page}?${parametres}` : page;
  const actif = (lien: string) => (adresse === lien ? "page" : undefined);

  function chercher(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q")).trim();
    router.push(q ? lien(`/produits?${new URLSearchParams({ q })}`) : lien("/produits"));
  }

  return (
    <header className="b-entete">
      <div className="b-entete-haut b-largeur">
        <Link href={lien()} className="b-marque">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={adressePhoto(logoUrl)} alt="" />
          ) : (
            <span aria-hidden>{nom.trim()[0]?.toUpperCase()}</span>
          )}
          {nom}
        </Link>
        <form className="b-recherche" role="search" onSubmit={chercher}>
          <input key={recherche} type="search" name="q" defaultValue={recherche} placeholder="Chercher un produit" aria-label="Chercher un produit" />
          <button type="submit" aria-label="Chercher">
            <Icone nom="loupe" />
          </button>
        </form>
        <nav className="b-menu" aria-label="Menu">
          <Link href={lien()} aria-current={page === lien() ? "page" : undefined}>
            Accueil
          </Link>
          <Link href={lien("/produits")} aria-current={actif(lien("/produits"))}>
            Produits
          </Link>
          <Link href={lien("/suivi")} aria-current={page.startsWith(lien("/suivi")) ? "page" : undefined}>
            Ma commande
          </Link>
        </nav>
        <Link href={lien("/panier")} className="b-rond" aria-label={`Panier, ${nombre} article${nombre > 1 ? "s" : ""}`}>
          <Icone nom="sac" />
          {nombre > 0 && <span className="b-compteur">{nombre}</span>}
        </Link>
      </div>
      <nav className="b-rayons b-largeur" aria-label="Catégories">
        <ul>
          <li>
            <Link href={lien("/produits")} aria-current={actif(lien("/produits"))}>
              Tout voir
            </Link>
          </li>
          {categories.map((categorie) => (
            <li key={categorie}>
              <Link
                href={lienCategorie(categorie)}
                aria-current={page === lien("/produits") && parametres.get("categorie") === categorie ? "page" : undefined}
              >
                {categorie}
              </Link>
            </li>
          ))}
          {promotions && (
            <li>
              <Link href={lien("/produits?promotions=1")} aria-current={actif(lien("/produits?promotions=1"))}>
                <Icone nom="etiquette" />
                Promotions
              </Link>
            </li>
          )}
        </ul>
        <Link href={lien("/produits?favoris=1")} className="b-rond" aria-label={`Favoris, ${favoris.length}`}>
          <Icone nom="coeur" />
          {favoris.length > 0 && <span className="b-compteur">{favoris.length}</span>}
        </Link>
      </nav>
    </header>
  );
}
