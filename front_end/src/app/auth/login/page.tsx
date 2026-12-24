import FormulaireConnexion from "@/components/auth/FormulaireConnexion";

/** Garde seulement le chemin : on ne renvoie jamais vers un autre site. */
function pageSuivante(adresse?: string) {
  try {
    const { pathname, search } = new URL(adresse ?? "", "http://interne");
    return pathname === "/" || pathname.startsWith("//") ? "/dashboard" : pathname + search;
  } catch {
    return "/dashboard";
  }
}

export default async function PageConnexion({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  return <FormulaireConnexion suivante={pageSuivante(callbackUrl)} />;
}
