"use client";

import Link from "next/link";
import { useState } from "react";
import Confirmation from "@/components/ui/Confirmation";
import Message from "@/components/ui/Message";
import Page from "@/components/ui/Page";
import Tableau from "@/components/ui/Tableau";
import { messageErreur, useApi, useLignes } from "@/hooks/useApi";
import { useRelations } from "@/hooks/useRelations";
import { type ActionLigne, cheminApi, ECRANS, type Ligne } from "@/lib/ecrans";
import { formaterNombre } from "@/lib/format";
import Valeur, { texteColonne } from "./Valeur";

const SUPPRIMER = "supprimer";
type Demande = { ligne: Ligne; action: ActionLigne<Ligne> | typeof SUPPRIMER };

export default function Liste({ cle }: { cle: string }) {
  const ecran = ECRANS[cle];
  const appeler = useApi();
  const { donnees: lignes, erreur, recharger, incomplet, chargerPlus } = useLignes<Ligne>(cle);
  const relations = useRelations(ecran.colonnes.flatMap((c) => c.relation?.ecran ?? []));
  const [demande, setDemande] = useState<Demande | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreurAction, setErreurAction] = useState<string | null>(null);

  async function executer({ ligne, action }: Demande) {
    if (!appeler) return;
    setEnCours(true);
    setErreurAction(null);
    try {
      await appeler(
        action !== SUPPRIMER && action.adresse ? action.adresse(ligne) : cheminApi(ecran, String(ligne.id)),
        action === SUPPRIMER
          ? { methode: "DELETE" }
          : action.adresse
            ? { methode: "POST" }
            : { methode: "PATCH", corps: action.modification },
      );
      await recharger();
    } catch (e) {
      setErreurAction(messageErreur(e));
    } finally {
      setEnCours(false);
      setDemande(null);
    }
  }

  return (
    <Page titre={ecran.titre}>
      <Message>{erreur ?? erreurAction}</Message>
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
            <td>{ligne.id}</td>
            {ecran.colonnes.map((colonne) => (
              <td key={colonne.titre}>
                <Valeur colonne={colonne} ligne={ligne} relations={relations} />
              </td>
            ))}
            <td className="actions-ligne">
              {!ecran.sansFiche && (
                <Link href={`/${cle}/show/${ligne.id}`} className="btn btn-default btn-xs" title="Voir" aria-label="Voir">
                  <i className="fa fa-eye" />
                </Link>
              )}
              {ecran.actions
                ?.filter((action) => action.visible(ligne))
                .map((action) => (
                  <button
                    key={action.titre}
                    type="button"
                    className={`btn btn-${action.couleur} btn-xs`}
                    title={action.titre}
                    aria-label={action.titre}
                    disabled={enCours}
                    onClick={() => (action.confirmation ? setDemande({ ligne, action }) : executer({ ligne, action }))}
                  >
                    <i className={`fa fa-${action.icone}`} />
                  </button>
                ))}
              {ecran.champs && (ecran.modifiable?.(ligne) ?? true) && (
                <Link href={`/${cle}/update/${ligne.id}`} className="btn btn-primary btn-xs" title="Modifier" aria-label="Modifier">
                  <i className="fa fa-pencil" />
                </Link>
              )}
              {ecran.champs && (ecran.supprimable?.(ligne) ?? true) && (
                <button
                  type="button"
                  className="btn btn-danger btn-xs"
                  title="Supprimer"
                  aria-label="Supprimer"
                  onClick={() => setDemande({ ligne, action: SUPPRIMER })}
                >
                  <i className="fa fa-trash" />
                </button>
              )}
            </td>
          </tr>
        )}
      </Tableau>
      {incomplet && (
        <p>
          Seules les {formaterNombre(lignes?.length ?? 0)} lignes les plus récentes sont chargées ; la recherche et les exports portent sur elles.{" "}
          <button type="button" className="btn btn-default btn-sm" onClick={() => chargerPlus().catch((e) => setErreurAction(messageErreur(e)))}>
            Charger les plus anciennes
          </button>
        </p>
      )}
      {demande && (
        <Confirmation
          titre={`${demande.action === SUPPRIMER ? "Supprimer" : demande.action.titre} : ${ecran.nomLigne(demande.ligne)}`}
          texte={demande.action === SUPPRIMER ? "Cette suppression est définitive." : (demande.action.confirmation ?? "")}
          bouton={demande.action === SUPPRIMER ? "Supprimer" : demande.action.titre}
          enCours={enCours}
          onConfirmer={() => executer(demande)}
          onFermer={() => setDemande(null)}
        />
      )}
    </Page>
  );
}
