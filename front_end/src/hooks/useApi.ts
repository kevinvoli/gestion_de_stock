"use client";

import { signOut, useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { appelerApi, ErreurApi } from "@/lib/api";
import { cheminApi, ECRANS } from "@/lib/ecrans";

type Options = Omit<NonNullable<Parameters<typeof appelerApi>[1]>, "jeton">;

export const messageErreur = (erreur: unknown) =>
  erreur instanceof Error ? erreur.message : "Une erreur est survenue";

/** Fonction d'appel à l'API avec le jeton de l'utilisateur, ou `null` tant que la session charge. */
export function useApi() {
  const { data: session } = useSession();
  const jeton = session?.accessToken;

  const appeler = useCallback(
    async <T,>(chemin: string, options?: Options) => {
      try {
        return await appelerApi<T>(chemin, { ...options, jeton });
      } catch (erreur) {
        // Jeton expiré ou refusé : il faut se reconnecter
        if (erreur instanceof ErreurApi && erreur.statut === 401) {
          await signOut({ callbackUrl: "/auth/login" });
        }
        throw erreur;
      }
    },
    [jeton],
  );
  return jeton ? appeler : null;
}

/** Charge des données à l'affichage de la page. Un chemin `null` ne charge rien. */
export function useDonnees<T>(chemin: string | null) {
  const appeler = useApi();
  const [donnees, setDonnees] = useState<T | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const recharger = useCallback(async () => {
    if (!appeler || !chemin) return;
    try {
      setDonnees(await appeler<T>(chemin));
      setErreur(null);
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }, [appeler, chemin]);

  useEffect(() => {
    recharger();
  }, [recharger]);

  return { donnees, erreur, recharger, chargement: !!chemin && donnees === null && erreur === null };
}

/** Charge toutes les lignes d'un écran. */
export const useLignes = <T,>(cle: string | null) => useDonnees<T[]>(cle && cheminApi(ECRANS[cle]));
