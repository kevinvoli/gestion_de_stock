const API_PUBLIQUE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3003";

// Dans Docker, le serveur Next.js ne joint pas la gateway à la même adresse que le navigateur.
const API_URL = typeof window === "undefined" ? (process.env.API_URL_INTERNE ?? API_PUBLIQUE) : API_PUBLIQUE;

export class ErreurApi extends Error {
  constructor(
    message: string,
    readonly statut: number,
    /** Messages de validation, par nom de champ */
    readonly champs: Record<string, string> = {},
  ) {
    super(message);
  }
}

type OptionsApi = { methode?: "GET" | "POST" | "PATCH" | "DELETE"; corps?: unknown; jeton?: string };

/** Appelle la gateway et renvoie la réponse, ou lève une ErreurApi avec un message lisible. */
export async function appelerApi<T>(chemin: string, { methode = "GET", corps, jeton }: OptionsApi = {}): Promise<T> {
  let reponse: Response;
  try {
    reponse = await fetch(`${API_URL}/${chemin}`, {
      method: methode,
      cache: "no-store",
      headers: {
        ...(corps === undefined ? {} : { "Content-Type": "application/json" }),
        ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}),
      },
      body: corps === undefined ? undefined : JSON.stringify(corps),
    });
  } catch {
    throw new ErreurApi("Le serveur ne répond pas. Vérifiez que la gateway est démarrée.", 0);
  }

  const donnees = await reponse.json().catch(() => null);
  if (!reponse.ok) {
    const erreurs: { property: string; messages: string[] }[] = donnees?.errors ?? [];
    throw new ErreurApi(
      [donnees?.message ?? `Erreur ${reponse.status}`].flat().join(", "),
      reponse.status,
      Object.fromEntries(erreurs.map(({ property, messages }) => [property, messages.join(", ")])),
    );
  }
  return donnees as T;
}
