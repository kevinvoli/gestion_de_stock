"use client";

import Link from "next/link";
import { useState } from "react";
import Barres from "@/components/graphiques/Barres";
import Colonnes from "@/components/graphiques/Colonnes";
import Message from "@/components/ui/Message";
import Page from "@/components/ui/Page";
import { useDonnees } from "@/hooks/useApi";
import { CANAUX } from "@/lib/ecrans";
import { formaterJour, formaterNombre } from "@/lib/format";
import { formaterMontant } from "@/lib/magasin";
import type { Indicateurs } from "@/types/entites";

const PERIODES = [
  { jours: 7, libelle: "7 jours" },
  { jours: 30, libelle: "30 jours" },
  { jours: 90, libelle: "90 jours" },
];

const pourcent = (taux: number | null) => (taux === null ? "–" : taux.toLocaleString("fr-FR", { style: "percent", maximumFractionDigits: 1 }));
const montant = (valeur: number | null) => (valeur === null ? "–" : formaterMontant(Math.round(valeur)));
const pluriel = (n: number, mot: string) => `${formaterNombre(n)} ${mot}${n > 1 ? "s" : ""}`;

const duree = (heures: number) =>
  heures < 1 ? "moins d'une heure" : heures < 48 ? pluriel(heures, "heure") : pluriel(Math.round(heures / 24), "jour");

function Evolution({ actuel, precedent, baisseBonne = false }: { actuel: number | null; precedent: number | null; baisseBonne?: boolean }) {
  if (actuel === null || !precedent) return <small className="text-muted">Pas de comparaison possible</small>;
  const ecart = (actuel - precedent) / Math.abs(precedent);
  if (Math.abs(ecart) < 0.005) return <small className="text-muted">Stable</small>;
  const bon = ecart > 0 !== baisseBonne;
  return (
    <small className={bon ? "evolution-bonne" : "evolution-mauvaise"}>
      <i className={`fa fa-arrow-${ecart > 0 ? "up" : "down"}`} aria-hidden /> {ecart > 0 ? "+" : "−"}
      {pourcent(Math.abs(ecart))} par rapport à la période précédente
    </small>
  );
}

function Tuile({ titre, valeur, children }: { titre: string; valeur: string; children?: React.ReactNode }) {
  return (
    <div className="tuile">
      <span>{titre}</span>
      <strong>{valeur}</strong>
      {children}
    </div>
  );
}

function Bloc({ titre, aide, children }: { titre: string; aide?: string; children: React.ReactNode }) {
  return (
    <div className="box">
      <div className="box-header">
        <h3 className="box-title">{titre}</h3>
        {aide && <p className="text-muted aide-bloc">{aide}</p>}
      </div>
      <div className="box-body">{children}</div>
    </div>
  );
}

function Resultats({ donnees }: { donnees: Indicateurs }) {
  const { actuel, precedent, parJour, parHeure, campagnes, stock, impayes, livraisons } = donnees;
  // Au plus une date sous l'axe toutes les six colonnes environ
  const pas = Math.max(1, Math.ceil(parJour.length / 6));

  return (
    <>
      <div className="tuiles">
        <Tuile titre="Chiffre d'affaires" valeur={montant(actuel.ca)}>
          <Evolution actuel={actuel.ca} precedent={precedent.ca} />
        </Tuile>
        <Tuile titre="Ventes" valeur={formaterNombre(actuel.nombreVentes)}>
          <Evolution actuel={actuel.nombreVentes} precedent={precedent.nombreVentes} />
        </Tuile>
        <Tuile titre="Panier moyen" valeur={montant(actuel.panierMoyen)}>
          <Evolution actuel={actuel.panierMoyen} precedent={precedent.panierMoyen} />
        </Tuile>
        <Tuile titre="Marge sur les articles" valeur={actuel.tauxMarge === null ? "–" : montant(actuel.marge)}>
          <small className="text-muted">
            {actuel.tauxMarge !== null && `${pourcent(actuel.tauxMarge)} du prix de vente. `}
            {actuel.caSansCout > 0 && `Sans compter ${montant(actuel.caSansCout)} de ventes dont le prix d'achat est inconnu.`}
          </small>
        </Tuile>
        <Tuile titre="Nouveaux clients" valeur={formaterNombre(actuel.nouveauxClients)}>
          <small className="text-muted">{pourcent(actuel.tauxFidelite)} des acheteurs avaient déjà acheté</small>
        </Tuile>
        <Tuile titre="Livraisons réussies" valeur={pourcent(actuel.tauxLivraison)}>
          <small className="text-muted">
            {pluriel(actuel.echouees, "échec")}
            {actuel.delaiLivraisonHeures !== null && `, livré en ${duree(actuel.delaiLivraisonHeures)} en moyenne`}
          </small>
        </Tuile>
        <Tuile titre="Commandes retournées" valeur={pourcent(actuel.tauxRetour)}>
          <small className="text-muted">{pourcent(actuel.tauxAnnulation)} annulées avant validation</small>
        </Tuile>
        <Tuile titre="À encaisser" valeur={montant(impayes.montant)}>
          <small className="text-muted">
            <Link href="/commandes/commandes">{pluriel(impayes.nombre, "vente")}</Link> à payer, toutes dates confondues
          </small>
        </Tuile>
      </div>

      <Bloc titre="Chiffre d'affaires par jour">
        <Colonnes
          titre="Chiffre d'affaires par jour"
          colonnes={parJour.map(({ jour, ca, nombre }) => ({
            cle: jour,
            valeur: ca,
            bulle: `${formaterJour(jour)} : ${montant(ca)}, ${pluriel(nombre, "vente")}`,
          }))}
          reperes={parJour
            .map(({ jour }, position) => ({ position, texte: formaterJour(jour).slice(0, 5) }))
            .filter(({ position }) => (parJour.length - 1 - position) % pas === 0)}
        />
        <details>
          <summary>Voir les chiffres</summary>
          <table className="table table-condensed">
            <thead>
              <tr>
                <th>Jour</th>
                <th>Ventes</th>
                <th>Chiffre d&apos;affaires</th>
              </tr>
            </thead>
            <tbody>
              {parJour
                .filter((j) => j.nombre > 0)
                .map((j) => (
                  <tr key={j.jour}>
                    <td>{formaterJour(j.jour)}</td>
                    <td>{formaterNombre(j.nombre)}</td>
                    <td>{montant(j.ca)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </details>
      </Bloc>

      <div className="row">
        <div className="col-md-6">
          <Bloc titre="Ventes par canal">
            <Barres
              vide="Aucune vente sur la période."
              barres={donnees.parCanal.map(({ canal, ca, nombre }) => ({
                cle: canal ?? "",
                nom: canal ? CANAUX[canal] : "Non précisé",
                valeur: ca,
                texte: montant(ca),
                detail: pluriel(nombre, "vente"),
              }))}
            />
          </Bloc>
        </div>
        <div className="col-md-6">
          <Bloc titre="Produits les plus vendus">
            <Barres
              vide="Aucune vente sur la période."
              barres={donnees.topProduits.map(({ id, nom, ca, quantite }) => ({
                cle: id,
                nom: <Link href={`/Stock/Produits/show/${id}`}>{nom}</Link>,
                valeur: ca,
                texte: montant(ca),
                detail: `${pluriel(quantite, "article")}`,
              }))}
            />
          </Bloc>
        </div>
      </div>

      <Bloc titre="Lives et campagnes" aide="Toutes les ventes validées amenées par chaque campagne active sur la période.">
        {campagnes.length === 0 ? (
          <p className="text-muted">
            Aucune campagne sur la période. <Link href="/crm/campagnes/add">Ajouter un live ou une campagne</Link>
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table en-fiches">
              <thead>
                <tr>
                  <th>Campagne</th>
                  <th>Canal</th>
                  <th>Ventes</th>
                  <th>Chiffre d&apos;affaires</th>
                  <th>Dépense</th>
                  <th title="Chiffre d'affaires divisé par la dépense">Retour (ROAS)</th>
                  <th>Coût par vente</th>
                  <th>Ventes pour 1 000 vues</th>
                </tr>
              </thead>
              <tbody>
                {campagnes.map((c) => (
                  <tr key={c.id}>
                    <td className="titre-fiche">
                      <Link href={`/crm/campagnes/show/${c.id}`}>{c.nom}</Link> <small className="text-muted">{c.type}</small>
                    </td>
                    <td data-titre="Canal">{CANAUX[c.canal]}</td>
                    <td data-titre="Ventes">{formaterNombre(c.nombre)}</td>
                    <td data-titre="Chiffre d'affaires">{montant(c.ca)}</td>
                    <td data-titre="Dépense">{montant(c.depense)}</td>
                    <td data-titre="Retour (ROAS)">{c.roas === null ? "–" : `x ${c.roas.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}`}</td>
                    <td data-titre="Coût par vente">{montant(c.coutParVente)}</td>
                    <td data-titre="Ventes pour 1 000 vues">{c.ventesPour1000Vues === null ? "–" : c.ventesPour1000Vues.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Bloc>

      <Bloc titre="Heures des commandes" aide="Quand vos clients commandent : utile pour choisir l'heure d'un live ou d'une publication.">
        <Colonnes
          titre="Nombre de commandes par heure"
          colonnes={parHeure.map(({ heure, nombre }) => ({
            cle: String(heure),
            valeur: nombre,
            bulle: `De ${heure} h à ${heure + 1} h : ${pluriel(nombre, "commande")}`,
          }))}
          reperes={[0, 6, 12, 18, 23].map((heure) => ({ position: heure, texte: `${heure} h` }))}
        />
      </Bloc>

      <div className="row">
        <div className="col-md-6">
          <Bloc titre="À commander bientôt" aide="Au rythme de la période, ces produits seront épuisés dans moins de deux semaines.">
            {donnees.aCommander.length === 0 && <p className="text-muted">Rien à commander.</p>}
            <ul className="list-unstyled liste-fiche">
              {donnees.aCommander.map((p) => (
                <li key={p.id}>
                  <Link href={`/Stock/Produits/show/${p.id}`}>{p.nom}</Link> :{" "}
                  {p.stock === 0 ? "épuisé" : `${formaterNombre(p.stock)} en stock, soit ${p.joursRestants < 1 ? "moins d'un jour" : pluriel(p.joursRestants, "jour")}`}
                </li>
              ))}
            </ul>
          </Bloc>
        </div>
        <div className="col-md-6">
          <Bloc titre="Produits qui ne se vendent pas" aide="En stock, sans aucune vente sur la période. Idées pour un live ou une promotion.">
            {donnees.dormants.length === 0 && <p className="text-muted">Tous les produits en stock se vendent.</p>}
            <ul className="list-unstyled liste-fiche">
              {donnees.dormants.map((p) => (
                <li key={p.id}>
                  <Link href={`/Stock/Produits/show/${p.id}`}>{p.nom}</Link> : {formaterNombre(p.stock)} en stock
                  {p.valeur > 0 && `, ${montant(p.valeur)} immobilisés`}
                </li>
              ))}
            </ul>
          </Bloc>
        </div>
      </div>

      <Bloc titre="Stock et livraisons aujourd'hui">
        <ul className="list-unstyled liste-fiche">
          <li>
            Valeur du stock au prix d&apos;achat : <strong>{montant(stock.valeur)}</strong>
            {stock.sansPrixAchat > 0 && ` (${pluriel(stock.sansPrixAchat, "produit")} sans prix d'achat, non compté${stock.sansPrixAchat > 1 ? "s" : ""})`}
          </li>
          <li>{pluriel(stock.ruptures, "produit")} en rupture de stock</li>
          <li>
            <Link href="/commandes/livraisons">Livraisons en cours</Link> : {formaterNombre(livraisons.sortantes)} vers des clients,{" "}
            {formaterNombre(livraisons.entrantes)} attendues de fournisseurs
            {livraisons.enRetard > 0 && <strong className="text-red">, dont {formaterNombre(livraisons.enRetard)} en retard</strong>}
          </li>
          <li>Coût des livraisons aux clients sur la période : {montant(actuel.coutLivraisons)}</li>
        </ul>
      </Bloc>
    </>
  );
}

export default function PageIndicateurs() {
  const [jours, setJours] = useState(30);
  const { donnees, erreur } = useDonnees<Indicateurs>(`indicateurs?jours=${jours}`);

  return (
    <Page titre="Indicateurs" sousTitre={donnees ? `du ${formaterJour(donnees.debut)} au ${formaterJour(donnees.fin)}` : undefined}>
      <div className="btn-group periodes" role="group" aria-label="Période">
        {PERIODES.map((p) => (
          <button
            key={p.jours}
            type="button"
            className={`btn btn-sm ${jours === p.jours ? "btn-primary" : "btn-default"}`}
            aria-pressed={jours === p.jours}
            onClick={() => setJours(p.jours)}
          >
            {p.libelle}
          </button>
        ))}
      </div>
      <Message>{erreur}</Message>
      {!donnees && !erreur && <p>Chargement…</p>}
      {donnees && <Resultats donnees={donnees} />}
      <p className="text-muted">Les ventes comptées sont les commandes validées, hors frais de livraison.</p>
    </Page>
  );
}
