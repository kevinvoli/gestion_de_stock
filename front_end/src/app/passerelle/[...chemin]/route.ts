import type { NextRequest } from "next/server";
import { API_INTERNE } from "@/lib/api";

/** Seules ces routes de la gateway servent aux navigateurs ; les autres sont réservées aux services. */
const ROUTES = ["gateway", "boutique", "boutiques", "invitations", "photos", "indicateurs", "journal-services"];
const TAILLE_MAX = 6 * 1024 * 1024;

const refus = (statut: number, message: string) => Response.json({ statusCode: statut, message }, { status: statut });

/**
 * Transmet à la gateway les appels du navigateur. Un téléphone n'a ainsi qu'une seule adresse à joindre,
 * et la gateway n'est jamais exposée.
 */
async function transmettre(requete: NextRequest, { params }: { params: Promise<{ chemin: string[] }> }) {
  const { chemin } = await params;
  if (!ROUTES.includes(chemin[0]) || chemin.includes("..")) return refus(404, "Adresse inconnue");

  const entetes = new Headers();
  for (const nom of ["authorization", "content-type", "if-none-match", "if-modified-since", "x-forwarded-for"]) {
    const valeur = requete.headers.get(nom);
    if (valeur) entetes.set(nom, valeur);
  }
  if (Number(requete.headers.get("content-length")) > TAILLE_MAX) return refus(413, "Fichier trop lourd : 5 Mo au plus");
  const avecCorps = !["GET", "HEAD"].includes(requete.method);

  try {
    const reponse = await fetch(`${API_INTERNE}/${chemin.map(encodeURIComponent).join("/")}${requete.nextUrl.search}`, {
      method: requete.method,
      headers: entetes,
      body: avecCorps ? await requete.arrayBuffer() : undefined,
      cache: "no-store",
      redirect: "manual",
    });
    const retour = new Headers();
    for (const nom of ["content-type", "cache-control", "etag", "last-modified", "retry-after", "x-content-type-options"]) {
      const valeur = reponse.headers.get(nom);
      if (valeur) retour.set(nom, valeur);
    }
    return new Response(reponse.body, { status: reponse.status, headers: retour });
  } catch {
    return refus(502, "Le serveur ne répond pas. Réessayez dans un instant.");
  }
}

export { transmettre as DELETE, transmettre as GET, transmettre as PATCH, transmettre as POST };
