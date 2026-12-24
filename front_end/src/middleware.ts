export { auth as middleware } from "@/auth";

// Toutes les pages demandent une connexion, sauf /auth, la boutique des clients et les fichiers statiques.
export const config = {
  matcher: ["/((?!api/auth|auth/|boutique|_next/|favicon.ico|dist/|js/|plugins/).*)"],
};
