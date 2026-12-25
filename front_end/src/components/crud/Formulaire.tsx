"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Message from "@/components/ui/Message";
import { messageErreur, useApi } from "@/hooks/useApi";
import { useRelations } from "@/hooks/useRelations";
import { ErreurApi } from "@/lib/api";
import { type Champ, cheminApi, ECRANS, type Ligne } from "@/lib/ecrans";
import ChampFormulaire from "./ChampFormulaire";
import PlusDeDetails from "./PlusDeDetails";

type Valeurs = Record<string, string>;

const versTexte = ({ nom, type }: Champ, ligne?: Ligne) => {
  const valeur = (ligne as Record<string, unknown> | undefined)?.[nom];
  if (valeur === null || valeur === undefined) return "";
  return type === "date" ? String(valeur).slice(0, 10) : String(valeur);
};

const versApi = ({ type, relation }: Champ, texte: string) => {
  if (type === "ouinon") return texte === "true";
  if (texte === "") return null;
  return type === "nombre" || type === "montant" || relation ? Number(texte) : texte;
};

/** Formulaire d'ajout, ou de modification quand `ligne` est donnée. */
export default function Formulaire({ cle, ligne }: { cle: string; ligne?: Ligne }) {
  const ecran = ECRANS[cle];
  const champs = (ecran.champs ?? []).filter((champ) => !ligne || !champ.creationSeulement);
  const router = useRouter();
  const appeler = useApi();
  const relations = useRelations(champs.flatMap((champ) => champ.relation ?? []));
  // Un lien peut remplir des champs à l'avance : /commandes/paiements/add?commandeId=5
  const proposees = useSearchParams();
  const prerempli = !ligne && proposees.size > 0;
  const [initiales] = useState<Valeurs>(() => Object.fromEntries(champs.map((champ) => [champ.nom, versTexte(champ, ligne)])));
  const [valeurs, setValeurs] = useState<Valeurs>(() =>
    ligne
      ? initiales
      : Object.fromEntries(champs.map(({ nom, defaut = "" }) => [nom, proposees.get(nom) ?? defaut])),
  );
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<unknown>(null);

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    if (!appeler) return;
    // Seuls les champs remplis (ajout) ou changés (modification) sont envoyés
    const corps = Object.fromEntries(
      champs
        .filter((champ) => valeurs[champ.nom] !== initiales[champ.nom])
        .map((champ) => [champ.nom, versApi(champ, valeurs[champ.nom])]),
    );
    setEnCours(true);
    setErreur(null);
    try {
      if (!ligne) await appeler(cheminApi({ ...ecran, ...ecran.creation }, "create"), { methode: "POST", corps });
      else if (Object.keys(corps).length > 0) {
        await appeler(cheminApi(ecran, String(ligne.id)), { methode: "PATCH", corps });
      }
      if (prerempli) router.back();
      else router.push(`/${cle}`);
    } catch (e) {
      setErreur(e);
      setEnCours(false);
    }
  }

  const erreursChamps = erreur instanceof ErreurApi ? erreur.champs : {};
  const saisie = (champ: Champ) => (
    <ChampFormulaire
      key={champ.nom}
      champ={champ}
      valeur={valeurs[champ.nom]}
      onChange={(valeur) => setValeurs((v) => ({ ...v, [champ.nom]: valeur }))}
      // Une catégorie ne peut pas être sa propre parente
      lignes={champ.relation === undefined ? null : relations[champ.relation]?.filter((l) => champ.relation !== cle || l.id !== ligne?.id)}
      erreur={erreursChamps[champ.nom]}
      modification={!!ligne}
    />
  );
  return (
    <form className="box box-primary" onSubmit={enregistrer}>
      <div className="box-body">
        <Message>{erreur ? messageErreur(erreur) : null}</Message>
        {champs.filter((champ) => !champ.secondaire).map(saisie)}
        {champs.some((champ) => champ.secondaire) && (
          <PlusDeDetails ouvrir={champs.some((champ) => champ.secondaire && erreursChamps[champ.nom])}>
            {champs.filter((champ) => champ.secondaire).map(saisie)}
          </PlusDeDetails>
        )}
      </div>
      <div className="box-footer boutons">
        <button type="submit" className="btn btn-primary" disabled={enCours || !appeler}>
          {ecran.creation?.bouton ?? "Enregistrer"}
        </button>
        <Link href={`/${cle}`} className="btn btn-default">
          Annuler
        </Link>
      </div>
    </form>
  );
}
