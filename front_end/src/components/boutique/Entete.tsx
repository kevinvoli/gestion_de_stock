"use client";

import Link from "next/link";
import { NOM_MAGASIN } from "@/lib/magasin";
import { usePanier } from "./panier";

export default function Entete() {
  const { lignes } = usePanier();
  const nombre = lignes?.reduce((somme, l) => somme + l.quantite, 0) ?? 0;
  return (
    <header className="b-entete">
      <Link href="/boutique" className="b-marque">
        {NOM_MAGASIN}
      </Link>
      <Link href="/boutique/panier" className="b-lien-panier">
        Panier{nombre > 0 && <span className="b-compteur">{nombre}</span>}
      </Link>
    </header>
  );
}
