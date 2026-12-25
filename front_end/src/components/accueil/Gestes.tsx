"use client";

import Link from "next/link";
import PartagerBoutique from "./PartagerBoutique";

const GESTES = [
  { href: "/commandes/commandes/add", titre: "Nouvelle vente", icone: "shopping-cart", couleur: "vert" },
  { href: "/Stock/Produits/add", titre: "Ajouter un produit", icone: "camera", couleur: "bleu" },
  { href: "/commandes/commandes?q=en attente", titre: "Commandes à traiter", icone: "inbox", couleur: "orange" },
  { href: "/commandes/livraisons", titre: "Livraisons", icone: "truck", couleur: "violet" },
  { href: "/ma-boutique", titre: "Ma boutique", icone: "paint-brush", couleur: "gris" },
];

/** Grands boutons des gestes de tous les jours, en haut de l'accueil. */
export function GestesCourants() {
  return (
    <div className="gestes">
      {GESTES.map(({ href, titre, icone, couleur }) => (
        <Link key={href} href={href} className={`geste geste-${couleur}`}>
          <i className={`fa fa-${icone}`} aria-hidden />
          {titre}
        </Link>
      ))}
      <PartagerBoutique className="geste geste-rose">
        <i className="fa fa-share-alt" aria-hidden />
        Partager ma boutique
      </PartagerBoutique>
    </div>
  );
}

/** Montré tant que la boutique n'a aucun produit. */
export function PremiersPas() {
  return (
    <div className="box box-success">
      <div className="box-header">
        <h2 className="box-title">Bienvenue ! Pour bien commencer</h2>
      </div>
      <ol className="premiers-pas">
        <li>
          <Link href="/ma-boutique">Choisissez votre couleur et votre logo</Link>
        </li>
        <li>
          <Link href="/Stock/Produits/add">Ajoutez un premier produit : une photo, un nom, un prix</Link>
        </li>
        <li>Partagez votre boutique à vos clients avec le bouton « Partager ma boutique »</li>
      </ol>
    </div>
  );
}
