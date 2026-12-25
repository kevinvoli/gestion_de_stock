"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import FicheClient from "@/components/fiches/FicheClient";
import FicheCommande from "@/components/fiches/FicheCommande";
import FicheProduit from "@/components/fiches/FicheProduit";
import HistoriqueLivraison from "@/components/fiches/HistoriqueLivraison";
import LienCampagne from "@/components/fiches/LienCampagne";
import Message from "@/components/ui/Message";
import Page from "@/components/ui/Page";
import { useDonnees } from "@/hooks/useApi";
import { useRelations } from "@/hooks/useRelations";
import { cheminApi, ECRANS, type Ligne } from "@/lib/ecrans";
import { useActions } from "./actions";
import Valeur, { texteColonne } from "./Valeur";

type PropsComplement = { ligne: Ligne; recharger: () => void };

/** Chaque complément attend les lignes de son propre écran */
const complement = <T extends Ligne>(Composant: React.ComponentType<{ ligne: T; recharger: () => void }>) =>
  Composant as unknown as React.ComponentType<PropsComplement>;

/** Partie de la fiche propre à un écran, sous ses champs. */
const COMPLEMENTS: Record<string, React.ComponentType<PropsComplement>> = {
  "Stock/Produits": complement(FicheProduit),
  "commandes/commandes": complement(FicheCommande),
  "commandes/livraisons": complement(HistoriqueLivraison),
  "crm/clients": FicheClient,
  "crm/campagnes": LienCampagne,
};

export default function Fiche({ cle, id }: { cle: string; id: string }) {
  const ecran = ECRANS[cle];
  const router = useRouter();
  const { donnees: ligne, erreur, chargement, recharger } = useDonnees<Ligne>(cheminApi(ecran, id));
  const Complement = COMPLEMENTS[cle];
  const relations = useRelations(ecran.colonnes.flatMap((c) => c.relation?.ecran ?? []));
  const {
    erreur: erreurAction,
    boutonsActions,
    boutonSupprimer,
    confirmation,
  } = useActions(cle, (supprimee) => (supprimee ? router.push(`/${cle}`) : recharger()));
  const actions = ligne && boutonsActions(ligne, false, true);

  return (
    <Page titre={ecran.titre} sousTitre={`n° ${id}`} parent={{ titre: ecran.titre, href: `/${cle}` }}>
      <Message>{erreur ?? erreurAction}</Message>
      {chargement && <p>Chargement…</p>}
      {ligne && (
        <div className="box box-primary">
          <div className="box-body">
            {!!actions?.length && <p className="boutons">{actions}</p>}
            <dl className="dl-horizontal fiche">
              {ecran.colonnes.map((colonne) => (
                <div key={colonne.titre} className={texteColonne(colonne, ligne, relations) ? undefined : "hidden-xs"}>
                  <dt>{colonne.titre}</dt>
                  <dd>
                    <Valeur colonne={colonne} ligne={ligne} relations={relations} />
                  </dd>
                </div>
              ))}
            </dl>
            {Complement && <Complement ligne={ligne} recharger={recharger} />}
          </div>
          <div className="box-footer boutons">
            {ecran.champs && (ecran.modifiable?.(ligne) ?? true) && (
              <Link href={`/${cle}/update/${id}`} className="btn btn-primary">
                <i className="fa fa-pencil" aria-hidden /> Modifier
              </Link>
            )}
            {boutonsActions(ligne, false, false)}
            {boutonSupprimer(ligne)}
            <Link href={`/${cle}`} className="btn btn-default">
              Retour à la liste
            </Link>
          </div>
        </div>
      )}
      {confirmation}
    </Page>
  );
}
