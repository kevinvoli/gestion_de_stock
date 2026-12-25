"use client";

import Link from "next/link";
import Icone, { type NomIcone } from "./Icone";
import { useMagasin } from "./magasin";

type Props = { icone?: NomIcone; titre: string; texte: string; lien?: string; action?: string; alerte?: boolean };

/** Bloc affiché quand il n'y a rien à montrer : panier vide, produit introuvable… */
export default function Vide({ icone = "sac", titre, texte, lien, action = "Voir les produits", alerte }: Props) {
  const { lien: adresse } = useMagasin();
  return (
    <div className="b-vide" role={alerte ? "alert" : undefined}>
      <span className="b-pastille">
        <Icone nom={icone} />
      </span>
      <h1>{titre}</h1>
      <p>{texte}</p>
      <Link href={lien ?? adresse("/produits")} className="b-bouton">
        {action}
        <Icone nom="fleche" />
      </Link>
    </div>
  );
}
