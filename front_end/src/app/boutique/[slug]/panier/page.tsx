"use client";

import Link from "next/link";
import Etapes from "@/components/boutique/Etapes";
import Fil from "@/components/boutique/Fil";
import Icone from "@/components/boutique/Icone";
import { useMagasin } from "@/components/boutique/magasin";
import { usePanier } from "@/components/boutique/panier";
import Photo from "@/components/boutique/Photo";
import Quantite from "@/components/boutique/Quantite";
import Vide from "@/components/boutique/Vide";

export default function PagePanier() {
  const { lien, montant } = useMagasin();
  const { lignes, nombre, total, changer, vider } = usePanier();
  if (!lignes) return <p className="b-attente">Chargement…</p>;
  if (lignes.length === 0) return <Vide titre="Votre panier est vide" texte="Ajoutez des produits pour passer commande." />;

  const epuises = lignes.some((l) => !l.disponible);
  return (
    <>
      <Fil page="Panier" />
      <Etapes etape={1} />
      <div className="b-section-tete">
        <h1>Votre panier</h1>
        <Link href={lien("/produits")}>Continuer mes achats</Link>
      </div>
      <div className="b-deux-colonnes">
        <section aria-label="Articles">
          <ul className="b-lignes">
            {lignes.map(({ id, nom, prix, imageUrl, quantite, disponible }) => (
              <li key={id}>
                <Photo nom={nom} imageUrl={imageUrl} />
                <div>
                  <Link href={lien(`/produits/${id}`)}>{nom}</Link>
                  <p>{montant(prix)}</p>
                  {!disponible && <p className="b-erreur">Épuisé, à retirer du panier</p>}
                </div>
                <Quantite nom={nom} quantite={quantite} min={1} onChange={(q) => changer(id, q)} />
                <strong>{montant(prix * quantite)}</strong>
                <button type="button" className="b-rond" aria-label={`Enlever ${nom} du panier`} onClick={() => changer(id, 0)}>
                  <Icone nom="corbeille" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="b-lien" onClick={vider}>
            Vider le panier
          </button>
        </section>
        <aside className="b-encart">
          <h2>Récapitulatif</h2>
          <dl className="b-montants">
            <div>
              <dt>
                {nombre} article{nombre > 1 && "s"}
              </dt>
              <dd>{montant(total)}</dd>
            </div>
            <div>
              <dt>Livraison</dt>
              <dd>À confirmer</dd>
            </div>
            <div className="b-total">
              <dt>Total</dt>
              <dd>{montant(total)}</dd>
            </div>
          </dl>
          {epuises ? (
            <p className="b-erreur" role="alert">
              Enlevez les articles épuisés pour continuer.
            </p>
          ) : (
            <Link href={lien("/commande")} className="b-bouton b-pleine">
              Passer commande
              <Icone nom="fleche" />
            </Link>
          )}
          <p className="b-discret">Les frais de livraison vous sont donnés par le magasin quand il confirme.</p>
        </aside>
      </div>
    </>
  );
}
