/** Adresse de la gateway, jointe seulement par le serveur Next.js. */
export const API_INTERNE = process.env.API_URL_INTERNE || process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003";

// Le navigateur passe par app/passerelle, à la même adresse que le site
const API_URL = typeof window === "undefined" ? API_INTERNE : "/passerelle";

/** Adresse à afficher pour une photo : envoyée dans l'application (« /photos/… ») ou prise sur un autre site. */
export const adressePhoto = (url: string) => (url.startsWith("/photos/") ? `/passerelle${url}` : url);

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

type OptionsApi = {
  methode?: "GET" | "POST" | "PATCH" | "DELETE";
  /** Objet envoyé en JSON, ou formulaire avec un fichier */
  corps?: unknown;
  jeton?: string;
};

/** Appelle la gateway et renvoie la réponse, ou lève une ErreurApi avec un message lisible. */
export async function appelerApi<T>(chemin: string, { methode = "GET", corps, jeton }: OptionsApi = {}): Promise<T> {
  const formulaire = corps instanceof FormData;
  let reponse: Response;
  try {
    reponse = await fetch(`${API_URL}/${chemin}`, {
      method: methode,
      cache: "no-store",
      headers: {
        ...(corps === undefined || formulaire ? {} : { "Content-Type": "application/json" }),
        ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}),
      },
      body: corps === undefined ? undefined : formulaire ? corps : JSON.stringify(corps),
    });
  } catch {
    throw new ErreurApi("Pas de réponse. Vérifiez votre connexion Internet, puis réessayez.", 0);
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
