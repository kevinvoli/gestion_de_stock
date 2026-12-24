"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { messageErreur } from "@/hooks/useApi";
import { appelerApi } from "@/lib/api";
import { formaterDate, formaterJour } from "@/lib/format";
import { formaterMontant } from "@/lib/magasin";
import type { Commande, StatutLivraison } from "@/types/entites";

type CommandeSuivie = {
  numero: number;
  date: string;
  statut: Commande["statut"];
  remise: number;
  fraisLivraison: number;
  total: number;
  paye: number;
  reste: number;
  articles: { nom: string; quantite: number; prixUnitaire: number }[];
  livraisons: {
    statut: StatutLivraison;
    transporteur: string | null;
    numeroSuivi: string | null;
    datePrevue: string | null;
    evenements: { statut: StatutLivraison; date: string }[];
  }[];
};

const ETATS: Record<Commande["statut"], { titre: string; texte: string }> = {
  "en attente": { titre: "Commande reçue", texte: "Le magasin va vous contacter pour la confirmer." },
  "validée": { titre: "Commande confirmée", texte: "Vos articles sont réservés." },
  "annulée": { titre: "Commande annulée", texte: "Contactez le magasin si ce n'est pas normal." },
  "retournée": { titre: "Commande retournée", texte: "La marchandise est revenue au magasin." },
};

const ETAPES: Record<StatutLivraison, string> = {
  "prévue": "Livraison enregistrée",
  "en cours": "En route",
  "livrée": "Livrée",
  "échouée": "Livraison manquée, le magasin va vous recontacter",
};

export default function Suivi({ code }: { code: string }) {
  const [commande, setCommande] = useState<CommandeSuivie | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    appelerApi<CommandeSuivie>(`boutique/suivi/${encodeURIComponent(code)}`)
      .then(setCommande)
      .catch((e) => setErreur(messageErreur(e)));
  }, [code]);

  if (erreur) {
    return (
      <>
        <h1>Commande introuvable</h1>
        <p role="alert">{erreur}</p>
        <Link href="/boutique">Voir les produits</Link>
      </>
    );
  }
  if (!commande) return <p>Chargement…</p>;

  const { titre, texte } = ETATS[commande.statut];
  const active = commande.statut === "en attente" || commande.statut === "validée";
  return (
    <div className="b-suivi">
      <p className="b-discret">
        Commande n° {commande.numero}, le {formaterDate(commande.date)}
      </p>
      <h1>{titre}</h1>
      <p>{texte}</p>
      {active && <p className="b-discret">Gardez l&apos;adresse de cette page : elle montre où en est votre commande.</p>}

      {commande.statut !== "annulée" &&
        commande.livraisons.map((livraison, i) => (
          <section key={i}>
            <h2>Livraison{commande.livraisons.length > 1 && ` ${i + 1}`}</h2>
            {livraison.datePrevue && livraison.statut !== "livrée" && <p>Prévue le {formaterJour(livraison.datePrevue)}</p>}
            {livraison.transporteur && (
              <p>
                {livraison.transporteur}
                {livraison.numeroSuivi && ` : ${livraison.numeroSuivi}`}
              </p>
            )}
            <ol className="b-etapes">
              {livraison.evenements.map(({ statut, date }) => (
                <li key={`${statut}${date}`}>
                  <strong>{ETAPES[statut]}</strong>
                  <br />
                  {formaterDate(date)}
                </li>
              ))}
            </ol>
          </section>
        ))}

      <section>
        <h2>Articles</h2>
        <ul className="b-recapitulatif">
          {commande.articles.map(({ nom, quantite, prixUnitaire }, i) => (
            <li key={i}>
              <span>
                {quantite} x {nom}
              </span>
              <span>{formaterMontant(quantite * prixUnitaire)}</span>
            </li>
          ))}
          {commande.remise > 0 && (
            <li>
              <span>Remise</span>
              <span>- {formaterMontant(commande.remise)}</span>
            </li>
          )}
          {commande.fraisLivraison > 0 && (
            <li>
              <span>Livraison</span>
              <span>{formaterMontant(commande.fraisLivraison)}</span>
            </li>
          )}
          <li className="b-total">
            <strong>Total</strong>
            <strong>{formaterMontant(commande.total)}</strong>
          </li>
          {commande.paye > 0 && active && (
            <li>
              <span>{commande.reste > 0 ? "Reste à payer" : "Payé"}</span>
              <span>{formaterMontant(commande.reste > 0 ? commande.reste : commande.paye)}</span>
            </li>
          )}
        </ul>
      </section>
      <Link href="/boutique">Voir les produits</Link>
    </div>
  );
}
