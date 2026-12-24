export const formaterDate = (date: string | null | undefined) =>
  date ? new Date(date).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "";

export const formaterNombre = (nombre: number) => nombre.toLocaleString("fr-FR");
