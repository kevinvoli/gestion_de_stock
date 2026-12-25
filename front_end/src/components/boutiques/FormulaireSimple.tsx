"use client";

import { useState } from "react";
import ChampFormulaire from "@/components/crud/ChampFormulaire";
import Message from "@/components/ui/Message";
import { messageErreur } from "@/hooks/useApi";
import { ErreurApi } from "@/lib/api";
import type { Champ } from "@/lib/ecrans";

type Props = {
  champs: Champ[];
  initiales?: Record<string, string | null | undefined>;
  bouton: string;
  /** Une erreur levée ici s'affiche au-dessus du formulaire */
  onEnvoyer: (valeurs: Record<string, string>) => Promise<unknown>;
  onAnnuler?: () => void;
};

/** Petit formulaire hors des écrans de ECRANS : envoi, attente et erreurs. */
export default function FormulaireSimple({ champs, initiales = {}, bouton, onEnvoyer, onAnnuler }: Props) {
  const [valeurs, setValeurs] = useState(() => Object.fromEntries(champs.map(({ nom }) => [nom, initiales[nom] ?? ""])));
  const [erreur, setErreur] = useState<unknown>(null);
  const [enCours, setEnCours] = useState(false);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setEnCours(true);
    try {
      await onEnvoyer(valeurs);
    } catch (e) {
      setErreur(e);
    } finally {
      setEnCours(false);
    }
  }

  const erreursChamps = erreur instanceof ErreurApi ? erreur.champs : {};
  return (
    <form onSubmit={envoyer}>
      <Message>{erreur ? messageErreur(erreur) : null}</Message>
      {champs.map((champ) => (
        <ChampFormulaire
          key={champ.nom}
          champ={champ}
          valeur={valeurs[champ.nom]}
          onChange={(valeur) => setValeurs((v) => ({ ...v, [champ.nom]: valeur }))}
          erreur={erreursChamps[champ.nom]}
        />
      ))}
      <div className="boutons">
        <button type="submit" className="btn btn-primary" disabled={enCours}>
          {enCours ? "Un instant…" : bouton}
        </button>
        {onAnnuler && (
          <button type="button" className="btn btn-default" onClick={onAnnuler}>
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
