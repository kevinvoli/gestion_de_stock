"use client";

import Link from "next/link";
import { useState } from "react";
import { useActions } from "@/components/crud/actions";
import Message from "@/components/ui/Message";
import { messageErreur, useLignes } from "@/hooks/useApi";
import { COULEURS_LIVRAISON } from "@/lib/ecrans";
import { exporterFacture } from "@/lib/export";
import { formaterDate, formaterJour, formaterNombre } from "@/lib/format";
import { formaterMontant, lienSuivi, lienWhatsapp, magasinCourant } from "@/lib/magasin";
import type { Commande, Produit } from "@/types/entites";

/** Message proposé au client selon l'avancement de sa commande. */
function messageClient({ client, id, total, reste, codeSuivi }: Commande) {
  const suivi = codeSuivi && lienSuivi(codeSuivi);
  return [
    `Bonjour ${client?.nom}, ici ${magasinCourant().nom}.`,
    `Votre commande n° ${id} : ${formaterMontant(total)}${reste > 0 && reste < total ? `, reste à payer ${formaterMontant(reste)}` : ""}.`,
    suivi && `Suivez-la ici : ${suivi}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export default function FicheCommande({ ligne: commande, recharger }: { ligne: Commande; recharger: () => void }) {
  const { donnees: produits } = useLignes<Produit>("Stock/Produits");
  const [erreur, setErreur] = useState<string | null>(null);
  const livraisons = useActions("commandes/livraisons", recharger);
  const nomProduit = (id: number) => produits?.find((p) => p.id === id)?.nom ?? `n° ${id}`;
  const { client, reste, statut } = commande;
  const vente = commande.typeCommande === "vente";
  const active = statut === "en attente" || statut === "validée";
  const paiement = new URLSearchParams({
    commandeId: String(commande.id),
    type: reste < 0 ? "remboursement" : "paiement",
    montant: String(Math.abs(reste)),
  });

  return (
    <>
      <Message>{erreur ?? livraisons.erreur}</Message>
      {commande.campagne && <p>Campagne : {commande.campagne.nom}</p>}
      {commande.note && <p className="texte-saisi">{commande.note}</p>}
      <div className="table-responsive">
        <table className="table en-fiches">
          <thead>
            <tr>
              <th>Produit</th>
              <th>Quantité</th>
              <th>Prix unitaire</th>
              <th>Montant</th>
            </tr>
          </thead>
          <tbody>
            {commande.details.map((d) => (
              <tr key={d.id}>
                <td className="titre-fiche">{nomProduit(d.produitId)}</td>
                <td data-titre="Quantité">{formaterNombre(d.quantite)}</td>
                <td data-titre="Prix unitaire">{formaterMontant(d.prixUnitaire)}</td>
                <td data-titre="Montant">{formaterMontant(d.quantite * d.prixUnitaire)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {commande.remise > 0 && (
              <tr>
                <td colSpan={3}>Remise</td>
                <td>- {formaterMontant(commande.remise)}</td>
              </tr>
            )}
            {commande.fraisLivraison > 0 && (
              <tr>
                <td colSpan={3}>Livraison</td>
                <td>{formaterMontant(commande.fraisLivraison)}</td>
              </tr>
            )}
            <tr>
              <th colSpan={3}>Total</th>
              <th>{formaterMontant(commande.total)}</th>
            </tr>
          </tfoot>
        </table>
      </div>

      <p className="boutons">
        {reste !== 0 && (
          <Link href={`/commandes/paiements/add?${paiement}`} className="btn btn-success btn-sm">
            <i className="fa fa-money" /> {reste < 0 ? "Enregistrer le remboursement" : "Enregistrer un paiement"}
          </Link>
        )}
        {active && (
          <Link href={`/commandes/livraisons/add?commandeId=${commande.id}`} className="btn btn-primary btn-sm">
            <i className="fa fa-truck" /> Ajouter une livraison
          </Link>
        )}
        {vente && statut === "validée" && (
          <button
            type="button"
            className="btn btn-default btn-sm"
            disabled={!produits}
            onClick={() => exporterFacture(commande, nomProduit).catch((e) => setErreur(messageErreur(e)))}
          >
            <i className="fa fa-file-pdf-o" /> Facture
          </button>
        )}
        {client?.telephone && (
          <a href={`tel:${client.telephone}`} className="btn btn-default btn-sm">
            <i className="fa fa-phone" /> Appeler
          </a>
        )}
        {vente && client?.telephone && (
          <a href={lienWhatsapp(client.telephone, messageClient(commande))} target="_blank" rel="noreferrer" className="btn btn-default btn-sm">
            <i className="fa fa-whatsapp" /> Écrire au client
          </a>
        )}
        {vente && commande.codeSuivi && (
          <Link href={magasinCourant().lien(`/suivi/${commande.codeSuivi}`)} className="btn btn-default btn-sm">
            <i className="fa fa-map-marker" /> Page de suivi du client
          </Link>
        )}
      </p>

      <div className="row">
        <div className="col-md-6">
          <h4>Paiements</h4>
          {commande.paiements.length === 0 && <p className="text-muted">Aucun paiement enregistré.</p>}
          <ul className="list-unstyled liste-fiche">
            {commande.paiements.map((p) => (
              <li key={p.id}>
                {formaterDate(p.date)}, {p.type === "remboursement" && "remboursement, "}
                {formaterMontant(p.montant)}, {p.moyen}
                {p.reference && ` (${p.reference})`}
              </li>
            ))}
          </ul>
        </div>
        <div className="col-md-6">
          <h4>Livraisons</h4>
          {commande.livraisons.length === 0 && <p className="text-muted">Aucune livraison prévue.</p>}
          <ul className="list-unstyled liste-fiche">
            {commande.livraisons.map((l) => (
              <li key={l.id}>
                <Link href={`/commandes/livraisons/show/${l.id}`}>n° {l.id}</Link>{" "}
                <span className={`label label-${COULEURS_LIVRAISON[l.statut]}`}>{l.statut}</span>
                {l.transporteur && ` ${l.transporteur}`}
                {l.datePrevue && !l.dateLivraison && `, prévue le ${formaterJour(l.datePrevue)}`}
                {l.dateLivraison && `, le ${formaterDate(l.dateLivraison)}`}
                <span className="boutons">{livraisons.boutonsActions(l)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {livraisons.confirmation}
    </>
  );
}
