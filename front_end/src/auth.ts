import NextAuth, { CredentialsSignin, type Session } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { appelerApi, ErreurApi } from "./lib/api";
import { connexionSchema } from "./lib/zod";

class ServeurInjoignable extends CredentialsSignin {
  code = "serveur";
}
class TropDEssais extends CredentialsSignin {
  code = "essais";
}

type ReponseConnexion = {
  boutique: { id: number; slug: string; nom: string };
  token: string;
  user: { id: number; email: string; name: string };
};

export const { handlers, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: { email: {}, password: {}, rester: {} },
      async authorize(saisie) {
        const { success, data } = connexionSchema.safeParse(saisie);
        if (!success) return null;
        try {
          const { token, user, boutique } = await appelerApi<ReponseConnexion>("gateway/login", {
            methode: "POST",
            corps: { ...data, rester: data.rester === "true" },
          });
          return { id: String(user.id), email: user.email, name: user.name, accessToken: token, boutique };
        } catch (erreur) {
          if (erreur instanceof ErreurApi && erreur.statut === 429) throw new TropDEssais();
          if (erreur instanceof ErreurApi && erreur.statut >= 400 && erreur.statut < 500) return null;
          throw new ServeurInjoignable();
        }
      },
    }),
  ],
  // Durée du jeton « rester connecté ». Le jeton court expire avant : l'API le refuse et la personne se reconnecte.
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/auth/login" },
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
  callbacks: {
    // Une session d'avant les boutiques séparées doit se reconnecter
    authorized: ({ auth: session }) => !!session?.boutique,
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.accessToken = user.accessToken;
        token.boutique = user.boutique;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.accessToken = token.accessToken as string;
      session.boutique = token.boutique as Session["boutique"];
      return session;
    },
  },
});
