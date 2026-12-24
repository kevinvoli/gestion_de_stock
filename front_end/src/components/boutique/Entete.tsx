"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { NOM_MAGASIN } from "@/lib/magasin";
import { lienCategorie, useCatalogue } from "./catalogue";
import Icone from "./Icone";
import { usePanier } from "./panier";

export default function Entete() {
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
    router.push(q ? `/boutique/produits?${new URLSearchParams({ q })}` : "/boutique/produits");
  }

  return (
    <header className="b-entete">
      <div className="b-entete-haut b-largeur">
        <Link href="/boutique" className="b-marque">
          <span aria-hidden>{NOM_MAGASIN.trim()[0]?.toUpperCase()}</span>
          {NOM_MAGASIN}
        </Link>
        <form className="b-recherche" role="search" onSubmit={chercher}>
          <input key={recherche} type="search" name="q" defaultValue={recherche} placeholder="Chercher un produit" aria-label="Chercher un produit" />
          <button type="submit" aria-label="Chercher">
            <Icone nom="loupe" />
          </button>
        </form>
        <nav className="b-menu" aria-label="Menu">
          <Link href="/boutique" aria-current={page === "/boutique" ? "page" : undefined}>
            Accueil
          </Link>
          <Link href="/boutique/produits" aria-current={actif("/boutique/produits")}>
            Produits
          </Link>
          <Link href="/boutique/suivi" aria-current={page.startsWith("/boutique/suivi") ? "page" : undefined}>
            Ma commande
          </Link>
        </nav>
        <Link href="/boutique/panier" className="b-rond" aria-label={`Panier, ${nombre} article${nombre > 1 ? "s" : ""}`}>
          <Icone nom="sac" />
          {nombre > 0 && <span className="b-compteur">{nombre}</span>}
        </Link>
      </div>
      <nav className="b-rayons b-largeur" aria-label="Catégories">
        <ul>
          <li>
            <Link href="/boutique/produits" aria-current={actif("/boutique/produits")}>
              Tout voir
            </Link>
          </li>
          {categories.map((categorie) => (
            <li key={categorie}>
              <Link
                href={lienCategorie(categorie)}
                aria-current={page === "/boutique/produits" && parametres.get("categorie") === categorie ? "page" : undefined}
              >
                {categorie}
              </Link>
            </li>
          ))}
          {promotions && (
            <li>
              <Link href="/boutique/produits?promotions=1" aria-current={actif("/boutique/produits?promotions=1")}>
                <Icone nom="etiquette" />
                Promotions
              </Link>
            </li>
          )}
        </ul>
        <Link href="/boutique/produits?favoris=1" className="b-rond" aria-label={`Favoris, ${favoris.length}`}>
          <Icone nom="coeur" />
          {favoris.length > 0 && <span className="b-compteur">{favoris.length}</span>}
        </Link>
      </nav>
    </header>
  );
}
