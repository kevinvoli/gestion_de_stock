export { auth as middleware } from "@/auth";

// Toutes les pages demandent une connexion, sauf /auth et les fichiers statiques.
export const config = {
  matcher: ["/((?!api/auth|auth/|_next/|favicon.ico|dist/|js/|plugins/).*)"],
};
