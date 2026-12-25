"use client";

import Message from "@/components/ui/Message";
import Page from "@/components/ui/Page";
import Tableau from "@/components/ui/Tableau";
import { useDonnees } from "@/hooks/useApi";
import { formaterDate } from "@/lib/format";
import type { AppelService } from "@/types/entites";

const COLONNES = ["Date", "Service", "Statut", "Temps de réponse"];
const cellules = (appel: AppelService) => [
  formaterDate(appel.date),
  appel.serviceCible2?.nom ?? "",
  appel.statut,
  `${Number(appel.tempsReponse)} ms`,
];

export default function JournalServices() {
  const { donnees, erreur } = useDonnees<AppelService[]>("journal-services");
  return (
    <Page titre="Journal des services" sousTitre="1 000 derniers appels">
      <Message>{erreur}</Message>
      <Tableau
        colonnes={COLONNES}
        lignes={donnees}
        erreur={erreur}
        nomExport="Journal des services"
        cellules={cellules}
      >
        {(appel) => (
          <tr key={appel.id}>
            {cellules(appel).map((texte, i) => (
              <td key={i} data-titre={COLONNES[i]}>{texte}</td>
            ))}
          </tr>
        )}
      </Tableau>
    </Page>
  );
}
