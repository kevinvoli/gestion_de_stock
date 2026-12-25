"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { appelerApi } from "@/lib/api";
import type { Boutique } from "@/types/entites";
import { ADRESSE, NOM_BOUTIQUE, RESPONSABLE, TELEPHONE } from "./champs";
import FormulaireSimple from "./FormulaireSimple";

type Infos = Pick<Boutique, "nom" | "slug" | "adresse" | "responsable" | "telephone">;

/** La personne invitée prouve son invitation, relit ses informations, puis choisit son mot de passe. */
export default function ValiderInvitation() {
  const router = useRouter();
  // Le lien reçu contient le code après « # » ; lu dans le navigateur, donc après le premier affichage
  const [codeDuLien, setCodeDuLien] = useState<string | null>(null);
  const [invitation, setInvitation] = useState<{ infos: Infos; code: string } | null>(null);
  const [creee, setCreee] = useState(false);
  useEffect(() => setCodeDuLien(window.location.hash.match(/^#(\d{8})$/)?.[1] ?? ""), []);

  if (codeDuLien === null) return <p>Chargement…</p>;

  if (creee) {
    return (
      <>
        <p className="login-box-msg">Votre boutique est créée. Connectez-vous avec votre numéro et votre mot de passe.</p>
        <Link href="/auth/login" className="btn btn-primary btn-block">
          Se connecter
        </Link>
      </>
    );
  }

  if (!invitation) {
    return (
      <>
        <h1 className="titre-connexion">Bienvenue !</h1>
        <p>Entrez votre numéro et le code que vous avez reçu.</p>
        <FormulaireSimple
          key="code"
          champs={[
            { ...TELEPHONE, libelle: "Votre numéro de téléphone" },
            { nom: "code", libelle: "Votre code à 8 chiffres", max: 11 },
          ]}
          initiales={{ code: codeDuLien }}
          bouton="Continuer"
          onEnvoyer={async (corps) => {
            const infos = await appelerApi<Infos>("invitations/lire", { methode: "POST", corps });
            setInvitation({ infos, code: corps.code });
          }}
        />
      </>
    );
  }

  const { infos, code } = invitation;
  return (
    <>
      <h1 className="titre-connexion">Vérifiez vos informations</h1>
      <p>Corrigez si besoin, puis choisissez un mot de passe. Vous vous connecterez avec le {infos.telephone}.</p>
      <FormulaireSimple
        key="validation"
        champs={[
          NOM_BOUTIQUE,
          ADRESSE,
          { ...RESPONSABLE, libelle: "Votre nom" },
          { nom: "password", libelle: "Choisissez un mot de passe", min: 8, max: 72, aide: "8 caractères au moins. Notez-le et ne le donnez à personne." },
        ]}
        initiales={infos}
        bouton="Créer ma boutique"
        onEnvoyer={async ({ adresse, ...saisie }) => {
          const { identifiant } = await appelerApi<{ identifiant: string }>("invitations/valider", {
            methode: "POST",
            corps: { ...saisie, adresse: adresse || null, telephone: infos.telephone, code },
          });
          const connexion = await signIn("credentials", { email: identifiant, password: saisie.password, rester: "true", redirect: false });
          if (connexion?.error) setCreee(true);
          else router.replace("/dashboard");
        }}
      />
    </>
  );
}
