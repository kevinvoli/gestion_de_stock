"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { messageErreur } from "@/hooks/useApi";
import { appelerApi } from "@/lib/api";
import { formaterDate, formaterJour } from "@/lib/format";
import { contacterMagasin, formaterMontant } from "@/lib/magasin";
import type { Commande, StatutLivraison } from "@/types/entites";
import Etapes from "./Etapes";
import Icone from "./Icone";
import Vide from "./Vide";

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
  const [copie, setCopie] = useState(false);

  useEffect(() => {
    appelerApi<CommandeSuivie>(`boutique/suivi/${encodeURIComponent(code)}`)
      .then(setCommande)
      .catch((e) => setErreur(messageErreur(e)));
  }, [code]);

  if (erreur) {
    return (
      <Vide icone="colis" titre="Commande introuvable" texte={erreur} lien="/boutique/suivi" action="Saisir un autre code" alerte />
    );
  }
  if (!commande) return <p>Chargement…</p>;

  const { titre, texte } = ETATS[commande.statut];
  const active = commande.statut === "en attente" || commande.statut === "validée";
  const whatsapp = contacterMagasin(`Bonjour, je vous écris au sujet de ma commande n° ${commande.numero}.`);
  return (
    <div className="b-suivi">
      {commande.statut === "en attente" && <Etapes etape={3} />}
      <div className="b-suivi-tete">
        <span className={`b-pastille ${active ? "b-pastille-ok" : ""}`}>
          <Icone nom={active ? "coche" : "colis"} />
        </span>
        <h1>{titre}</h1>
        <p>{texte}</p>
        <p className="b-discret">
          Commande n° {commande.numero}, le {formaterDate(commande.date)}
        </p>
      </div>
      {active && (
        <div className="b-encart b-lien-suivi">
          <p>
            <strong>Gardez ce lien</strong>
            <br />
            Cette page montre où en est votre commande.
          </p>
          <button
            type="button"
            className="b-bouton b-bouton-clair"
            onClick={() => navigator.clipboard.writeText(window.location.href).then(() => setCopie(true))}
          >
            <span aria-live="polite">{copie ? "Lien copié" : "Copier le lien"}</span>
          </button>
        </div>
      )}

      {commande.statut !== "annulée" &&
        commande.livraisons.map((livraison, i) => (
          <section key={i} className="b-cadre">
            <h2>
              <Icone nom="camion" />
              Livraison{commande.livraisons.length > 1 && ` ${i + 1}`}
            </h2>
            {livraison.datePrevue && livraison.statut !== "livrée" && <p>Prévue le {formaterJour(livraison.datePrevue)}</p>}
            {livraison.transporteur && (
              <p>
                {livraison.transporteur}
                {livraison.numeroSuivi && ` : ${livraison.numeroSuivi}`}
              </p>
            )}
            <ol className="b-historique">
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

      <section className="b-cadre">
        <h2>
          <Icone nom="sac" />
          Articles
        </h2>
        <dl className="b-montants">
          {commande.articles.map(({ nom, quantite, prixUnitaire }, i) => (
            <div key={i}>
              <dt>
                {quantite} x {nom}
              </dt>
              <dd>{formaterMontant(quantite * prixUnitaire)}</dd>
            </div>
          ))}
          {commande.remise > 0 && (
            <div>
              <dt>Remise</dt>
              <dd>- {formaterMontant(commande.remise)}</dd>
            </div>
          )}
          {commande.fraisLivraison > 0 && (
            <div>
              <dt>Livraison</dt>
              <dd>{formaterMontant(commande.fraisLivraison)}</dd>
            </div>
          )}
          <div className="b-total">
            <dt>Total</dt>
            <dd>{formaterMontant(commande.total)}</dd>
          </div>
          {commande.paye > 0 && active && (
            <div>
              <dt>{commande.reste > 0 ? "Reste à payer" : "Payé"}</dt>
              <dd>{formaterMontant(commande.reste > 0 ? commande.reste : commande.paye)}</dd>
            </div>
          )}
        </dl>
      </section>
      <div className="b-actions">
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noreferrer" className="b-bouton b-bouton-clair">
            <Icone nom="message" />
            Écrire au magasin
          </a>
        )}
        <Link href="/boutique/produits" className="b-bouton">
          Voir les produits
          <Icone nom="fleche" />
        </Link>
      </div>
    </div>
  );
}
