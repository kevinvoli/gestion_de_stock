"use client";

import Message from "@/components/ui/Message";
import Page from "@/components/ui/Page";
import { useDonnees } from "@/hooks/useApi";
import { cheminApi, ECRANS, type Ligne } from "@/lib/ecrans";
import type { Commande, Role } from "@/types/entites";
import Formulaire from "./Formulaire";
import FormulaireCommande from "./FormulaireCommande";
import PermissionsRole from "./PermissionsRole";

export default function Modification({ cle, id }: { cle: string; id: string }) {
  const ecran = ECRANS[cle];
  const { donnees: ligne, erreur, chargement } = useDonnees<Ligne>(cheminApi(ecran, id));
  const modifiable = ligne && (ecran.modifiable?.(ligne) ?? true);

  return (
    <Page titre={ecran.titre} sousTitre="Modifier" parent={{ titre: ecran.titre, href: `/${cle}` }}>
      <Message>{erreur ?? (ligne && !modifiable ? "Cet élément ne peut plus être modifié." : null)}</Message>
      {chargement && <p>Chargement…</p>}
      {modifiable &&
        (cle === "commandes/commandes" ? (
          <FormulaireCommande commande={ligne as Commande} />
        ) : (
          <Formulaire cle={cle} ligne={ligne} />
        ))}
      {ligne && cle === "administration/role" && <PermissionsRole role={ligne as Role} />}
    </Page>
  );
}
