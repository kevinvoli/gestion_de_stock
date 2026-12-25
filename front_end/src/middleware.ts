export { auth as middleware } from "@/auth";

// Toutes les pages demandent une connexion, sauf /auth, le site des boutiques, les appels à l'API (qui vérifie elle-même) et les fichiers statiques.
export const config = {
  matcher: ["/((?!api/auth|auth/|boutique|passerelle/|_next/|favicon.ico|application.webmanifest|application.js|hors-ligne.html|icones/|dist/|js/|plugins/).*)"],
};
