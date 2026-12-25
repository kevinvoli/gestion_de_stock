"use client";

import Link from "next/link";
import Message from "@/components/ui/Message";
import { useDonnees } from "@/hooks/useApi";
import { cheminApi, type Ligne } from "@/lib/ecrans";
import { formaterDate, formaterJour } from "@/lib/format";
import { formaterMontant, lienWhatsapp, magasinCourant } from "@/lib/magasin";
import type { ResumeClient } from "@/types/entites";

/** Achats, sommes dues et derniers échanges : ce qu'il faut savoir avant de répondre au client. */
export default function FicheClient({ ligne }: { ligne: Ligne }) {
  const { donnees: client, erreur } = useDonnees<ResumeClient>(
    cheminApi({ service: "ServiceCommande", module: "resumeClient" }, String(ligne.id)),
  );
  if (!client) return <Message>{erreur}</Message>;

  return (
    <>
      {client.note && <p className="texte-saisi">{client.note}</p>}
      <p>
        Total des achats : <strong>{formaterMontant(client.totalAchats)}</strong>
        {client.reste > 0 && (
          <>
            , dont <strong className="text-red">{formaterMontant(client.reste)}</strong> à payer
          </>
        )}
      </p>
      <p className="boutons">
        <Link href={`/crm/echanges/add?clientId=${client.id}`} className="btn btn-primary btn-sm">
          <i className="fa fa-comment-o" /> Noter un échange
        </Link>
        {client.telephone && (
          <a href={`tel:${client.telephone}`} className="btn btn-default btn-sm">
            <i className="fa fa-phone" /> Appeler
          </a>
        )}
        {client.telephone && (
          <a
            href={lienWhatsapp(client.telephone, `Bonjour ${client.nom}, ici ${magasinCourant().nom}.`)}
            target="_blank"
            rel="noreferrer"
            className="btn btn-default btn-sm"
          >
            <i className="fa fa-whatsapp" /> Écrire sur WhatsApp
          </a>
        )}
      </p>
      <div className="row">
        <div className="col-md-6">
          <h4>Dernières commandes</h4>
          {client.commandes.length === 0 && <p className="text-muted">Aucune commande.</p>}
          <ul className="list-unstyled liste-fiche">
            {client.commandes.map((c) => (
              <li key={c.id}>
                <Link href={`/commandes/commandes/show/${c.id}`}>n° {c.id}</Link>, {formaterDate(c.date)}, {formaterMontant(c.total)}, {c.statut}
              </li>
            ))}
          </ul>
        </div>
        <div className="col-md-6">
          <h4>Derniers échanges</h4>
          {client.interactions.length === 0 && <p className="text-muted">Aucun échange noté.</p>}
          <ul className="list-unstyled liste-fiche">
            {client.interactions.map((i) => (
              <li key={i.id}>
                <strong>
                  {formaterDate(i.date)}, {i.type}
                </strong>
                {i.dateRelance && !i.relanceFaite && ` (à recontacter le ${formaterJour(i.dateRelance)})`}
                <br />
                {i.contenu}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
