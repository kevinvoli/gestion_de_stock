"use client";

import Link from "next/link";
import { useState } from "react";
import ChampFormulaire from "@/components/crud/ChampFormulaire";
import Message from "@/components/ui/Message";
import { messageErreur } from "@/hooks/useApi";
import { appelerApi, ErreurApi } from "@/lib/api";
import type { Champ } from "@/lib/ecrans";

const CHAMPS: Champ[] = [
  { nom: "name", libelle: "Nom", min: 3, max: 100 },
  { nom: "email", libelle: "Email", type: "email", max: 100 },
  { nom: "password", libelle: "Mot de passe", type: "motdepasse", min: 8, max: 72, aide: "8 caractères au moins." },
];

export default function Inscription() {
  const [valeurs, setValeurs] = useState<Record<string, string>>({ name: "", email: "", password: "" });
  const [erreur, setErreur] = useState<unknown>(null);
  const [etat, setEtat] = useState<"saisie" | "envoi" | "cree">("saisie");

  async function inscrire(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setEtat("envoi");
    try {
      await appelerApi("gateway/create_user", { methode: "POST", corps: valeurs });
      setEtat("cree");
    } catch (e) {
      setErreur(e);
      setEtat("saisie");
    }
  }

  if (etat === "cree") {
    return (
      <>
        <Message type="success">
          Votre compte est créé. Un administrateur doit maintenant vous donner un rôle pour que vous puissiez voir les données.
        </Message>
        <Link href="/auth/login" className="btn btn-primary btn-block">
          Se connecter
        </Link>
      </>
    );
  }

  const erreursChamps = erreur instanceof ErreurApi ? erreur.champs : {};
  return (
    <>
      <p className="login-box-msg">Créer un compte</p>
      <Message>{erreur ? messageErreur(erreur) : null}</Message>
      <form onSubmit={inscrire}>
        {CHAMPS.map((champ) => (
          <ChampFormulaire
            key={champ.nom}
            champ={champ}
            valeur={valeurs[champ.nom]}
            onChange={(valeur) => setValeurs((v) => ({ ...v, [champ.nom]: valeur }))}
            erreur={erreursChamps[champ.nom]}
          />
        ))}
        <button type="submit" className="btn btn-primary btn-block" disabled={etat === "envoi"}>
          Créer le compte
        </button>
      </form>
      <br />
      <Link href="/auth/login">J&apos;ai déjà un compte</Link>
    </>
  );
}
