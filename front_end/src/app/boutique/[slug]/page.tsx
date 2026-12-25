"use client";

import Link from "next/link";
import CarteProduit from "@/components/boutique/CarteProduit";
import { baisse, useCatalogue, type Produit } from "@/components/boutique/catalogue";
import ChercherCommande from "@/components/boutique/ChercherCommande";
import Engagements from "@/components/boutique/Engagements";
import Icone from "@/components/boutique/Icone";
import { useMagasin } from "@/components/boutique/magasin";
import Photo from "@/components/boutique/Photo";
import Vide from "@/components/boutique/Vide";
import Vitrine from "@/components/boutique/Vitrine";
import { adressePhoto } from "@/lib/api";

const PAR_SECTION = 6;

function Section({ titre, lien, produits }: { titre: string; lien?: string; produits: Produit[] }) {
  return (
    <section>
      <div className="b-section-tete">
        <h2>{titre}</h2>
        {lien && <Link href={lien}>Tout voir</Link>}
      </div>
      <div className="b-grille b-defile">
        {produits.map((produit) => (
          <CarteProduit key={produit.id} produit={produit} />
        ))}
      </div>
    </section>
  );
}

export default function Accueil() {
  const { nom, slogan, presentation, banniereUrl, lien, lienCategorie } = useMagasin();
  const { produits, erreur, categories } = useCatalogue();
  if (erreur) return <Vide titre="La boutique ne répond pas" texte={erreur} lien={lien()} action="Réessayer" alerte />;
  if (!produits) return <p className="b-attente">Chargement…</p>;
  if (produits.length === 0) {
    return <Vide titre="Bientôt ici" texte="Aucun produit en vente pour le moment. Revenez bientôt." lien={lien("/suivi")} action="Suivre une commande" />;
  }

  const disponibles = produits.filter((p) => p.disponible);
  const promotions = disponibles.filter((p) => p.ancienPrix).sort((a, b) => baisse(b) - baisse(a));
  const vedettes = disponibles.filter((p) => p.rangVente).sort((a, b) => a.rangVente! - b.rangVente!);
  const vitrine = [...promotions, ...vedettes, ...produits.filter((p) => !p.ancienPrix && !p.rangVente)];
  return (
    <>
      <section className="b-banniere b-banniere-accueil">
        <div>
          <p className="b-accroche">Choisissez. Commandez. Recevez.</p>
          <h1>
            {slogan ?? (
              <>
                Vos achats <em>livrés chez vous</em>
              </>
            )}
          </h1>
          <p className="b-presentation">
            {presentation ?? `Commandez sans créer de compte. ${nom} vous contacte pour confirmer avant de livrer.`}
          </p>
          <div className="b-actions">
            <Link href={lien("/produits")} className="b-bouton">
              Voir les produits
              <Icone nom="fleche" />
            </Link>
            <Link href={lien("/suivi")} className="b-bouton b-bouton-clair">
              Suivre ma commande
            </Link>
          </div>
        </div>
        {banniereUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="b-banniere-photo" src={adressePhoto(banniereUrl)} alt="" />
        ) : (
          <Vitrine produits={vitrine} />
        )}
        {promotions.length > 0 && (
          <Link href={lien("/produits?promotions=1")} className="b-macaron">
            Jusqu&apos;à <strong>−{baisse(promotions[0])} %</strong>
          </Link>
        )}
      </section>

      {categories.length > 1 && (
        <section aria-label="Catégories">
          <ul className="b-cartes-categories b-defile">
            {categories.map((categorie) => {
              const articles = produits.filter((p) => p.categorie === categorie);
              const vitrine = articles.find((p) => p.imageUrl) ?? articles[0];
              return (
                <li key={categorie}>
                  <Link href={lienCategorie(categorie)}>
                    <Photo nom={vitrine.nom} imageUrl={vitrine.imageUrl} />
                    <span>
                      <strong>{categorie}</strong>
                      {articles.length} produit{articles.length > 1 && "s"}
                    </span>
                    <Icone nom="fleche" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {vedettes.length > 2 && <Section titre="Meilleures ventes" produits={vedettes.slice(0, PAR_SECTION)} />}
      <Section titre="Nouveautés" lien={lien("/produits")} produits={produits.slice(0, PAR_SECTION)} />
      <Engagements />

      <div className="b-duo">
        {promotions.length > 0 && (
          <section className="b-promo">
            <span className="b-pastille">
              <Icone nom="cadeau" />
            </span>
            <div>
              <h2>Les promotions du moment</h2>
              <p>
                {promotions.length} produit{promotions.length > 1 && "s"} à prix réduit.
              </p>
              <Link href={lien("/produits?promotions=1")} className="b-bouton b-bouton-clair">
                En profiter
                <Icone nom="fleche" />
              </Link>
            </div>
          </section>
        )}
        <section className="b-encart">
          <h2>Où en est votre commande ?</h2>
          <p>Collez le code ou le lien reçu en commandant.</p>
          <ChercherCommande />
        </section>
      </div>
    </>
  );
}
