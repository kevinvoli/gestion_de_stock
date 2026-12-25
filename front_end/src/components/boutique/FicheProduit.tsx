"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import CarteProduit from "./CarteProduit";
import { baisse, useCatalogue } from "./catalogue";
import { ENGAGEMENTS } from "./Engagements";
import Favori from "./Favori";
import Fil from "./Fil";
import Icone from "./Icone";
import { useMagasin } from "./magasin";
import { usePanier } from "./panier";
import Photo from "./Photo";
import Prix from "./Prix";
import Quantite from "./Quantite";
import Vide from "./Vide";

export default function FicheProduit({ id }: { id: number }) {
  const { lien, lienCategorie, contacter } = useMagasin();
  const router = useRouter();
  const { produits, erreur } = useCatalogue();
  const { ajouter } = usePanier();
  const [quantite, setQuantite] = useState(1);
  const [ajoute, setAjoute] = useState(false);

  if (erreur) return <Vide titre="La boutique ne répond pas" texte={erreur} lien={lien()} action="Retour à l'accueil" alerte />;
  if (!produits) return <p className="b-attente">Chargement…</p>;
  const produit = produits.find((p) => p.id === id);
  if (!produit) return <Vide titre="Produit introuvable" texte="Il n'est plus en vente ou l'adresse est incomplète." alerte />;

  const { nom, description, categorie, prix, ancienPrix, imageUrl, disponible } = produit;
  const remise = baisse(produit);
  // D'abord la même catégorie, puis le reste du magasin
  const autres = produits
    .filter((p) => p.id !== id && p.disponible)
    .sort((a, b) => Number(b.categorie === categorie) - Number(a.categorie === categorie))
    .slice(0, 4);
  const whatsapp = contacter(`Bonjour, j'ai une question sur « ${nom} ».`);
  return (
    <>
      <Fil parents={categorie ? [{ nom: categorie, lien: lienCategorie(categorie) }] : []} page={nom} />
      <div className="b-fiche">
        <div className="b-fiche-photo">
          <Photo nom={nom} imageUrl={imageUrl} />
          {remise > 0 && <span className="b-badge">−{remise} %</span>}
        </div>
        <div>
          {categorie && (
            <Link href={lienCategorie(categorie)} className="b-accroche">
              {categorie}
            </Link>
          )}
          <h1>{nom}</h1>
          <Prix prix={prix} ancienPrix={ancienPrix} />
          {description && <p className="b-description">{description}</p>}
          <p className={`b-stock ${disponible ? "" : "b-stock-vide"}`}>{disponible ? "En stock" : "Épuisé pour le moment"}</p>
          {disponible && (
            <>
              <div className="b-acheter">
                <Quantite nom={nom} quantite={quantite} min={1} onChange={setQuantite} />
                <button
                  type="button"
                  className="b-bouton"
                  onClick={() => {
                    ajouter(produit, quantite);
                    setAjoute(true);
                  }}
                >
                  <Icone nom="sac" />
                  Ajouter au panier
                </button>
                <Favori id={id} nom={nom} />
              </div>
              <button
                type="button"
                className="b-bouton b-bouton-clair b-pleine"
                onClick={() => {
                  if (!ajoute) ajouter(produit, quantite);
                  router.push(lien("/panier"));
                }}
              >
                {ajoute ? "Voir le panier" : "Acheter maintenant"}
              </button>
              <p role="status" className="b-ajoute">
                {ajoute && "Ajouté à votre panier."}
              </p>
            </>
          )}
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noreferrer" className="b-question">
              <Icone nom="message" />
              Poser une question sur WhatsApp
            </a>
          )}
          <ul className="b-encart b-atouts">
            {ENGAGEMENTS.slice(0, 3).map(({ icone, titre, texte }) => (
              <li key={titre}>
                <Icone nom={icone} />
                <div>
                  <strong>{titre}</strong>
                  <p>{texte}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {autres.length > 0 && (
        <section>
          <div className="b-section-tete">
            <h2>Vous aimerez aussi</h2>
            <Link href={lien("/produits")}>Tout voir</Link>
          </div>
          <div className="b-grille b-grille-4">
            {autres.map((p) => (
              <CarteProduit key={p.id} produit={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
