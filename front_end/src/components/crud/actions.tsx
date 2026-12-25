"use client";

import { useState } from "react";
import Confirmation from "@/components/ui/Confirmation";
import { messageErreur, useApi } from "@/hooks/useApi";
import { type ActionLigne, cheminApi, ECRANS, type Ligne, RESTAURABLES } from "@/lib/ecrans";

const SUPPRIMER = "supprimer";
/** Valider, livrer, marquer comme fait : la suite normale, à l'inverse d'annuler ou de supprimer */
const estCourant = (couleur: string) => couleur === "success" || couleur === "info";

type Demande = { ligne: Ligne; action: ActionLigne<Ligne> | typeof SUPPRIMER };

/** Boutons d'une ligne (valider, livrer, supprimer…), pour la liste et pour la fiche. */
export function useActions(cle: string, apres: (supprimee: boolean) => unknown) {
  const ecran = ECRANS[cle];
  const appeler = useApi();
  const [demande, setDemande] = useState<Demande | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function executer({ ligne, action }: Demande) {
    if (!appeler) return;
    setEnCours(true);
    setErreur(null);
    try {
      await appeler(
        action !== SUPPRIMER && action.adresse ? action.adresse(ligne) : cheminApi(ecran, String(ligne.id)),
        action === SUPPRIMER
          ? { methode: "DELETE" }
          : action.adresse
            ? { methode: "POST" }
            : { methode: "PATCH", corps: action.modification },
      );
      await apres(action === SUPPRIMER);
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnCours(false);
      setDemande(null);
    }
  }

  /**
   * Dans une liste, le nom du bouton n'est écrit que sur téléphone. Là, les gestes rares (annuler, supprimer)
   * ne sont que dans la fiche, loin du pouce.
   */
  const bouton = (dansListe: boolean, titre: string, icone: string, couleur: string, onClick: () => void) => (
    <button
      key={titre}
      type="button"
      className={`btn btn-${couleur} ${dansListe ? "btn-xs" : ""} ${dansListe && !ecran.sansFiche && !estCourant(couleur) ? "hidden-xs" : ""}`}
      title={titre}
      aria-label={titre}
      disabled={enCours}
      onClick={onClick}
    >
      <i className={`fa fa-${icone}`} aria-hidden />
      <span className={dansListe ? "visible-xs-inline" : ""}> {titre}</span>
    </button>
  );

  /** `courantes` : seulement les gestes de tous les jours, ou seulement les autres */
  const boutonsActions = (ligne: Ligne, dansListe = false, courantes?: boolean) =>
    ecran.actions
      ?.filter((action) => action.visible(ligne) && (courantes === undefined || courantes === estCourant(action.couleur)))
      .map((action) =>
        bouton(dansListe, action.titre, action.icone, action.couleur, () =>
          action.confirmation ? setDemande({ ligne, action }) : executer({ ligne, action }),
        ),
      );

  const boutonSupprimer = (ligne: Ligne, dansListe = false) =>
    ecran.champs &&
    (ecran.supprimable?.(ligne) ?? true) &&
    bouton(dansListe, "Supprimer", "trash", "danger", () => setDemande({ ligne, action: SUPPRIMER }));

  const confirmation = demande && (
    <Confirmation
      titre={`${demande.action === SUPPRIMER ? "Supprimer" : demande.action.titre} : ${ecran.nomLigne(demande.ligne)}`}
      texte={
        demande.action !== SUPPRIMER
          ? (demande.action.confirmation ?? "")
          : RESTAURABLES.includes(ecran.module)
            ? "Vous pourrez le retrouver dans la corbeille."
            : "Cette suppression est définitive."
      }
      bouton={demande.action === SUPPRIMER ? "Supprimer" : demande.action.titre}
      enCours={enCours}
      onConfirmer={() => executer(demande)}
      onFermer={() => setDemande(null)}
    />
  );

  return { erreur, boutonsActions, boutonSupprimer, confirmation };
}
