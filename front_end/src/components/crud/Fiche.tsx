"use client";

import Link from "next/link";
import FicheClient from "@/components/fiches/FicheClient";
import FicheCommande from "@/components/fiches/FicheCommande";
import HistoriqueLivraison from "@/components/fiches/HistoriqueLivraison";
import LienCampagne from "@/components/fiches/LienCampagne";
import Message from "@/components/ui/Message";
import Page from "@/components/ui/Page";
import { useDonnees } from "@/hooks/useApi";
import { useRelations } from "@/hooks/useRelations";
import { cheminApi, ECRANS, type Ligne } from "@/lib/ecrans";
import Valeur from "./Valeur";

/** Partie de la fiche propre à un écran, sous ses champs. */
const COMPLEMENTS: Record<string, React.ComponentType<{ ligne: Ligne }>> = {
  "commandes/commandes": FicheCommande as React.ComponentType<{ ligne: Ligne }>,
  "commandes/livraisons": HistoriqueLivraison as React.ComponentType<{ ligne: Ligne }>,
  "crm/clients": FicheClient,
  "crm/campagnes": LienCampagne,
};

export default function Fiche({ cle, id }: { cle: string; id: string }) {
  const ecran = ECRANS[cle];
  const { donnees: ligne, erreur, chargement } = useDonnees<Ligne>(cheminApi(ecran, id));
  const Complement = COMPLEMENTS[cle];
  const relations = useRelations(ecran.colonnes.flatMap((c) => c.relation?.ecran ?? []));

  return (
    <Page titre={ecran.titre} sousTitre={`n° ${id}`} parent={{ titre: ecran.titre, href: `/${cle}` }}>
      <Message>{erreur}</Message>
      {chargement && <p>Chargement…</p>}
      {ligne && (
        <div className="box box-primary">
          <div className="box-body">
            <dl className="dl-horizontal fiche">
              {ecran.colonnes.map((colonne) => (
                <div key={colonne.titre}>
                  <dt>{colonne.titre}</dt>
                  <dd>
                    <Valeur colonne={colonne} ligne={ligne} relations={relations} />
                  </dd>
                </div>
              ))}
            </dl>
            {Complement && <Complement ligne={ligne} />}
          </div>
          <div className="box-footer">
            {ecran.champs && (ecran.modifiable?.(ligne) ?? true) && (
              <Link href={`/${cle}/update/${id}`} className="btn btn-primary">
                Modifier
              </Link>
            )}{" "}
            <Link href={`/${cle}`} className="btn btn-default">
              Retour à la liste
            </Link>
          </div>
        </div>
      )}
    </Page>
  );
}
