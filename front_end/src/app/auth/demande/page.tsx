"use client";

import Link from "next/link";
import { useState } from "react";
import { ADRESSE, NOM_BOUTIQUE, RESPONSABLE, TELEPHONE } from "@/components/boutiques/champs";
import FormulaireSimple from "@/components/boutiques/FormulaireSimple";
import Message from "@/components/ui/Message";
import { appelerApi } from "@/lib/api";

export default function DemanderBoutique() {
  const [envoyee, setEnvoyee] = useState(false);
  if (envoyee) {
    return (
      <Message type="success">
        Votre demande est envoyée. Si elle est acceptée, vous recevrez sur WhatsApp un code pour créer votre boutique.
      </Message>
    );
  }
  return (
    <>
      <h1 className="titre-connexion">Demander une boutique</h1>
      <p>Votre site de vente et la gestion de vos commandes, sans rien payer. Votre demande est lue avant d&apos;être acceptée.</p>
      <FormulaireSimple
        champs={[
          NOM_BOUTIQUE,
          { ...RESPONSABLE, libelle: "Votre nom" },
          { ...TELEPHONE, libelle: "Votre numéro WhatsApp" },
          ADRESSE,
          { nom: "message", libelle: "Que vendez-vous ?", type: "long", max: 500, facultatif: true },
        ]}
        bouton="Envoyer ma demande"
        onEnvoyer={async ({ adresse, message, ...infos }) => {
          await appelerApi("invitations/demander", { methode: "POST", corps: { ...infos, adresse: adresse || null, message: message || null } });
          setEnvoyee(true);
        }}
      />
      <Link href="/auth/invitation">J&apos;ai déjà reçu un code</Link>
    </>
  );
}
