"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Photo from "@/components/boutique/Photo";
import { lireCampagne, usePanier } from "@/components/boutique/panier";
import { messageErreur } from "@/hooks/useApi";
import { appelerApi, ErreurApi } from "@/lib/api";
import { formaterMontant } from "@/lib/magasin";

const CHAMPS = [
  { nom: "nom", libelle: "Votre nom", type: "text", autoComplete: "name", max: 100 },
  { nom: "telephone", libelle: "Votre téléphone", type: "tel", autoComplete: "tel", max: 25 },
  { nom: "adresse", libelle: "Où livrer ? (commune, quartier, repère)", type: "text", autoComplete: "street-address", max: 500 },
];

export default function PagePanier() {
  const router = useRouter();
  const { lignes, changer, vider } = usePanier();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<unknown>(null);

  async function commander(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!lignes) return;
    const saisie = Object.fromEntries(new FormData(e.currentTarget));
    setEnCours(true);
    setErreur(null);
    try {
      const { codeSuivi } = await appelerApi<{ codeSuivi: string }>("boutique/commandes", {
        methode: "POST",
        corps: {
          ...saisie,
          campagneId: lireCampagne(),
          lignes: lignes.map(({ id, quantite }) => ({ produitId: id, quantite })),
        },
      });
      router.push(`/boutique/suivi/${codeSuivi}`);
      vider();
    } catch (e) {
      setErreur(e);
      setEnCours(false);
    }
  }

  if (!lignes) return <p>Chargement…</p>;
  if (enCours && lignes.length === 0) return <p>Commande enregistrée…</p>;
  if (lignes.length === 0) {
    return (
      <>
        <h1>Votre panier est vide</h1>
        <Link href="/boutique">Voir les produits</Link>
      </>
    );
  }

  const champsRefuses = erreur instanceof ErreurApi ? erreur.champs : {};
  const total = lignes.reduce((somme, l) => somme + l.prix * l.quantite, 0);
  return (
    <div className="b-panier">
      <section>
        <h1>Votre panier</h1>
        <ul className="b-lignes">
          {lignes.map(({ id, nom, prix, imageUrl, quantite }) => (
            <li key={id}>
              <Photo nom={nom} imageUrl={imageUrl} />
              <div>
                <strong>{nom}</strong>
                <br />
                {formaterMontant(prix)}
              </div>
              <span className="b-quantite">
                <button type="button" aria-label={`Retirer un ${nom}`} onClick={() => changer(id, quantite - 1)}>
                  −
                </button>
                <output>{quantite}</output>
                <button type="button" aria-label={`Ajouter un ${nom}`} onClick={() => changer(id, quantite + 1)}>
                  +
                </button>
              </span>
            </li>
          ))}
        </ul>
        <p className="b-total">
          Total <strong>{formaterMontant(total)}</strong>
        </p>
        <p className="b-discret">Hors frais de livraison, que le magasin vous indiquera en confirmant.</p>
      </section>

      <form onSubmit={commander}>
        <h2>Vos coordonnées</h2>
        {CHAMPS.map(({ nom, libelle, type, autoComplete, max }) => (
          <label key={nom}>
            {libelle}
            <input name={nom} type={type} autoComplete={autoComplete} maxLength={max} required aria-invalid={!!champsRefuses[nom]} />
            {champsRefuses[nom] && <span className="b-erreur">{champsRefuses[nom]}</span>}
          </label>
        ))}
        <label>
          Une précision ? (facultatif)
          <textarea name="note" rows={2} maxLength={500} />
        </label>
        {!!erreur && (
          <p className="b-erreur" role="alert">
            {Object.keys(champsRefuses).length > 0 ? "Vérifiez les champs signalés." : messageErreur(erreur)}
          </p>
        )}
        <button type="submit" className="b-commander" disabled={enCours}>
          {enCours ? "Envoi…" : "Commander"}
        </button>
        <p className="b-discret">Votre numéro sert à confirmer la commande et à organiser la livraison.</p>
      </form>
    </div>
  );
}
