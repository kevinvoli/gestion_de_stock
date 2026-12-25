"use client";

import Link from "next/link";
import { baisse, type Produit } from "./catalogue";
import Favori from "./Favori";
import Icone from "./Icone";
import { useMagasin } from "./magasin";
import { usePanier } from "./panier";
import Photo from "./Photo";
import Prix from "./Prix";
import Quantite from "./Quantite";

export default function CarteProduit({ produit }: { produit: Produit }) {
  const { lien } = useMagasin();
  const { lignes, ajouter, changer } = usePanier();
  const { id, nom, categorie, prix, ancienPrix, imageUrl, disponible } = produit;
  const quantite = lignes?.find((l) => l.id === id)?.quantite ?? 0;
  const remise = baisse(produit);
  return (
    <article className={`b-carte ${disponible ? "" : "b-epuisee"}`}>
      <div className="b-carte-photo">
        <Photo nom={nom} imageUrl={imageUrl} />
        {remise > 0 && <span className="b-badge">−{remise} %</span>}
        {disponible && quantite === 0 && (
          <button type="button" className="b-ajouter" aria-label={`Ajouter ${nom} au panier`} onClick={() => ajouter(produit)}>
            <Icone nom="sacPlus" />
          </button>
        )}
        {disponible && quantite > 0 && <Quantite nom={nom} quantite={quantite} onChange={(q) => changer(id, q)} />}
      </div>
      <div className="b-carte-texte">
        {categorie && <span className="b-carte-categorie">{categorie}</span>}
        <h3>
          <Link href={lien(`/produits/${id}`)}>{nom}</Link>
        </h3>
        <div className="b-carte-bas">
          <Prix prix={prix} ancienPrix={ancienPrix} />
          <Favori id={id} nom={nom} />
        </div>
        {!disponible && <span className="b-epuise">Épuisé</span>}
      </div>
    </article>
  );
}
