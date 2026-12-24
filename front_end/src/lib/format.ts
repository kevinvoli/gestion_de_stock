export const formaterDate = (date: string | null | undefined) =>
  date ? new Date(date).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "";

/** Jour sans heure : « 2026-12-24 » devient « 24/12/2026 », sans décalage de fuseau horaire. */
export const formaterJour = (jour: string | null | undefined) => (jour ? jour.slice(0, 10).split("-").reverse().join("/") : "");

/** Jour d'aujourd'hui, comme l'API écrit les jours : « 2026-12-24 ». */
export const aujourdhui = () => new Date().toLocaleDateString("sv-SE");

export const formaterNombre = (nombre: number) => nombre.toLocaleString("fr-FR");
