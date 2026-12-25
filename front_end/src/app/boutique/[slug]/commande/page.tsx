"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Etapes from "@/components/boutique/Etapes";
import Fil from "@/components/boutique/Fil";
import { useMagasin } from "@/components/boutique/magasin";
import { lireCampagne, usePanier } from "@/components/boutique/panier";
import Photo from "@/components/boutique/Photo";
import Vide from "@/components/boutique/Vide";
import { messageErreur } from "@/hooks/useApi";
import { appelerApi, ErreurApi } from "@/lib/api";

const GROUPES = [
  {
    titre: "Vous joindre",
    champs: [
      { nom: "nom", libelle: "Votre nom", type: "text", autoComplete: "name", max: 100 },
      { nom: "telephone", libelle: "Votre téléphone", type: "tel", autoComplete: "tel", max: 25, exemple: "07 00 00 00 00" },
    ],
  },
  {
    titre: "Vous livrer",
    champs: [
      { nom: "adresse", libelle: "Où livrer ?", type: "text", autoComplete: "street-address", max: 500, exemple: "Commune, quartier, repère" },
    ],
  },
];

export default function PageCommande() {
  const { slug, lien, montant } = useMagasin();
  const router = useRouter();
  const { lignes, total, vider } = usePanier();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<unknown>(null);

  async function commander(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!lignes) return;
    const saisie = Object.fromEntries(new FormData(e.currentTarget));
    setEnCours(true);
    setErreur(null);
    try {
      const { codeSuivi } = await appelerApi<{ codeSuivi: string }>(`boutique/${slug}/commandes`, {
        methode: "POST",
        corps: {
          ...saisie,
          campagneId: lireCampagne(slug),
          lignes: lignes.map(({ id, quantite }) => ({ produitId: id, quantite })),
        },
      });
      router.push(lien(`/suivi/${codeSuivi}`));
      vider();
    } catch (e) {
      setErreur(e);
      setEnCours(false);
    }
  }

  if (!lignes) return <p className="b-attente">Chargement…</p>;
  if (enCours && lignes.length === 0) return <p className="b-attente">Commande enregistrée…</p>;
  if (lignes.length === 0) return <Vide titre="Votre panier est vide" texte="Ajoutez des produits avant de commander." />;

  const champsRefuses = erreur instanceof ErreurApi ? erreur.champs : {};
  return (
    <>
      <Fil parents={[{ nom: "Panier", lien: lien("/panier") }]} page="Coordonnées" />
      <Etapes etape={2} />
      <div className="b-section-tete">
        <h1>Vos coordonnées</h1>
        <Link href={lien("/panier")}>Retour au panier</Link>
      </div>
      <div className="b-deux-colonnes">
        <form onSubmit={commander} className="b-formulaire">
          {GROUPES.map(({ titre, champs }, i) => (
            <fieldset key={titre} className="b-cadre">
              <legend>
                <span>{i + 1}</span>
                {titre}
              </legend>
              {champs.map(({ nom, libelle, type, autoComplete, max, exemple }) => (
                <label key={nom}>
                  {libelle}
                  <input
                    name={nom}
                    type={type}
                    autoComplete={autoComplete}
                    maxLength={max}
                    placeholder={exemple}
                    required
                    aria-invalid={!!champsRefuses[nom]}
                  />
                  {champsRefuses[nom] && <span className="b-erreur">{champsRefuses[nom]}</span>}
                </label>
              ))}
              {i === GROUPES.length - 1 && (
                <label>
                  Une précision ? (facultatif)
                  <textarea name="note" rows={2} maxLength={500} />
                </label>
              )}
            </fieldset>
          ))}
          {!!erreur && (
            <p className="b-alerte" role="alert">
              {Object.keys(champsRefuses).length > 0 ? "Vérifiez les champs signalés." : messageErreur(erreur)}
            </p>
          )}
          <button type="submit" className="b-bouton b-pleine b-commander" disabled={enCours}>
            {enCours ? "Envoi…" : `Commander · ${montant(total)}`}
          </button>
          <p className="b-discret">Rien à payer maintenant. Votre numéro sert à confirmer la commande et à organiser la livraison.</p>
        </form>
        <aside className="b-encart">
          <h2>Votre commande</h2>
          <ul className="b-apercu">
            {lignes.map(({ id, nom, prix, imageUrl, quantite }) => (
              <li key={id}>
                <Photo nom={nom} imageUrl={imageUrl} />
                <span>
                  {quantite} x {nom}
                </span>
                <strong>{montant(prix * quantite)}</strong>
              </li>
            ))}
          </ul>
          <dl className="b-montants">
            <div>
              <dt>Livraison</dt>
              <dd>À confirmer</dd>
            </div>
            <div className="b-total">
              <dt>Total</dt>
              <dd>{montant(total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </>
  );
}
