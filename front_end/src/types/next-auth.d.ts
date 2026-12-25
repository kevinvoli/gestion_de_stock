import type { DefaultSession } from "next-auth";

/** Boutique du compte connecté ; la n° 1 est la principale, qui gère les autres */
type BoutiqueCompte = { id: number; slug: string; nom: string };

declare module "next-auth" {
  interface User {
    accessToken?: string;
    boutique?: BoutiqueCompte;
  }
  interface Session {
    accessToken: string;
    boutique: BoutiqueCompte;
    user: { id: string } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    accessToken?: string;
    boutique?: BoutiqueCompte;
  }
}
