"use client";

import { useState } from "react";
import { lienWhatsapp, surCetOrdinateur } from "@/lib/magasin";
import type { Boutique } from "@/types/entites";

/** Code à donner à la personne. Il n'est montré qu'ici : le serveur n'en garde qu'une empreinte. */
export default function Invitation({ boutique, onFermer }: { boutique: Boutique & { code: string }; onFermer: () => void }) {
  const [copie, setCopie] = useState(false);
  const { nom, responsable, telephone, code } = boutique;
  const codeLisible = `${code.slice(0, 4)} ${code.slice(4)}`;
  // Le code est après « # » : le navigateur ne l'envoie jamais au serveur, donc à aucun journal
  const lien = `${window.location.origin}/auth/invitation#${code}`;
  const message = [
    `Bonjour ${responsable}, votre boutique « ${nom} » vous attend.`,
    `1. Ouvrez ce lien sur votre téléphone : ${lien}`,
    `2. Entrez votre numéro de téléphone et ce code : ${codeLisible}`,
    "3. Vérifiez les informations et choisissez votre mot de passe.",
    "Ce code marche pendant 7 jours. Ne le donnez à personne.",
  ].join("\n");

  return (
    <div className="box box-success">
      <div className="box-header">
        <h2 className="box-title">Invitation pour « {nom} »</h2>
      </div>
      <div className="box-body">
        <p>
          Envoyez ce code à <strong>{responsable}</strong>, au {telephone}. Notez-le : il ne sera plus affiché ensuite.
        </p>
        <p className="code-invitation">{codeLisible}</p>
        {surCetOrdinateur() && (
          <p className="text-muted">
            L&apos;application n&apos;est pas encore en ligne : pour l&apos;instant, le lien ne s&apos;ouvre que sur cet ordinateur.
          </p>
        )}
        <div className="boutons">
          <a href={lienWhatsapp(telephone ?? "", message)} target="_blank" rel="noreferrer" className="btn btn-success">
            <i className="fa fa-whatsapp" aria-hidden /> Envoyer par WhatsApp
          </a>
          <button
            type="button"
            className="btn btn-default"
            onClick={() => navigator.clipboard.writeText(message).then(() => setCopie(true))}
          >
            <i className="fa fa-copy" aria-hidden /> {copie ? "Message copié" : "Copier le message"}
          </button>
          <button type="button" className="btn btn-default" onClick={onFermer}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
