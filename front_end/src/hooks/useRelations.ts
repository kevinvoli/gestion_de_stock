"use client";

import { useEffect, useState } from "react";
import type { Relations } from "@/components/crud/Valeur";
import { cheminApi, ECRANS, type Ligne } from "@/lib/ecrans";
import { useApi } from "./useApi";

/** Charge les lignes des écrans liés. `null` : pas encore chargé ; vide si la lecture est refusée. */
export function useRelations(cles: string[]) {
  const appeler = useApi();
  const [relations, setRelations] = useState<Relations>({});
  const liste = [...new Set(cles)].sort().join(",");

  useEffect(() => {
    if (!appeler || !liste) return;
    let actif = true;
    for (const cle of liste.split(",")) {
      appeler<Ligne[]>(cheminApi(ECRANS[cle]))
        .catch(() => [])
        .then((lignes) => actif && setRelations((r) => ({ ...r, [cle]: lignes })));
    }
    return () => {
      actif = false;
    };
  }, [appeler, liste]);

  return relations;
}
