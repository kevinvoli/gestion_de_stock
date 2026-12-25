"use client";

import Link from "next/link";
import { useState } from "react";
import Message from "@/components/ui/Message";
import Page from "@/components/ui/Page";
import Tableau from "@/components/ui/Tableau";
import { messageErreur, useLignes } from "@/hooks/useApi";
import { useRelations } from "@/hooks/useRelations";
import { adressePhoto } from "@/lib/api";
import { ECRANS, type Ligne } from "@/lib/ecrans";
import { formaterNombre } from "@/lib/format";
import { useActions } from "./actions";
import Valeur, { texteColonne } from "./Valeur";

const majuscule = (texte: string) => texte.charAt(0).toUpperCase() + texte.slice(1);

export default function Liste({ cle }: { cle: string }) {
  const ecran = ECRANS[cle];
  const { donnees: lignes, erreur, recharger, incomplet, chargerPlus } = useLignes<Ligne>(cle);
  const relations = useRelations(ecran.colonnes.flatMap((c) => c.relation?.ecran ?? []));
  const { erreur: erreurAction, boutonsActions, boutonSupprimer, confirmation } = useActions(cle, recharger);
  const [erreurSuite, setErreurSuite] = useState<string | null>(null);

  /** Sur téléphone, chaque ligne devient une fiche : son nom en titre, puis ses autres valeurs. */
  function titreFiche(ligne: Ligne) {
    const photo = ecran.photo?.(ligne);
    const nom = majuscule(ecran.nomLigne(ligne));
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {photo && <img src={adressePhoto(photo)} alt="" loading="lazy" />}
        {ecran.sansFiche ? nom : <Link href={`/${cle}/show/${ligne.id}`}>{nom}</Link>}
      </>
    );
  }

  return (
    <Page titre={ecran.titre}>
      <Message>{erreur ?? erreurAction ?? erreurSuite}</Message>
      <Tableau
        colonnes={["N°", ...ecran.colonnes.map((c) => c.titre), "Actions"]}
        lignes={lignes}
        erreur={erreur}
        nomExport={ecran.titre}
        cellules={(ligne) => [String(ligne.id), ...ecran.colonnes.map((c) => texteColonne(c, ligne, relations))]}
        boutons={
          ecran.champs && (
            <Link href={`/${cle}/add`} className="btn btn-primary btn-sm">
              <i className="fa fa-plus" /> {ecran.creation?.bouton ?? "Ajouter"}
            </Link>
          )
        }
      >
        {(ligne) => (
          <tr key={ligne.id}>
            <td className="titre-fiche visible-xs">{titreFiche(ligne)}</td>
            <td className="hidden-xs">{ligne.id}</td>
            {ecran.colonnes.map((colonne) => (
              <td
                key={colonne.titre}
                data-titre={colonne.titre}
                className={texteColonne(colonne, ligne, relations) === ecran.nomLigne(ligne) ? "hidden-xs" : undefined}
              >
                <Valeur colonne={colonne} ligne={ligne} relations={relations} />
              </td>
            ))}
            <td className="actions-ligne">
              {!ecran.sansFiche && (
                <Link href={`/${cle}/show/${ligne.id}`} className="btn btn-default btn-xs" title="Voir" aria-label="Voir">
                  <i className="fa fa-eye" aria-hidden />
                  <span className="visible-xs-inline"> Voir</span>
                </Link>
              )}
              {boutonsActions(ligne, true)}
              {ecran.champs && (ecran.modifiable?.(ligne) ?? true) && (
                <Link href={`/${cle}/update/${ligne.id}`} className="btn btn-primary btn-xs" title="Modifier" aria-label="Modifier">
                  <i className="fa fa-pencil" aria-hidden />
                  <span className="visible-xs-inline"> Modifier</span>
                </Link>
              )}
              {boutonSupprimer(ligne, true)}
            </td>
          </tr>
        )}
      </Tableau>
      {incomplet && (
        <p>
          Seules les {formaterNombre(lignes?.length ?? 0)} lignes les plus récentes sont chargées ; la recherche et les exports portent sur elles.{" "}
          <button type="button" className="btn btn-default btn-sm" onClick={() => chargerPlus().catch((e) => setErreurSuite(messageErreur(e)))}>
            Charger les plus anciennes
          </button>
        </p>
      )}
      {confirmation}
    </Page>
  );
}
