import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { appelerApi, ErreurApi } from "./lib/api";
import { connexionSchema } from "./lib/zod";

class ServeurInjoignable extends CredentialsSignin {
  code = "serveur";
}

type ReponseConnexion = { token: string; user: { id: number; email: string; name: string } };

export const { handlers, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(saisie) {
        const { success, data } = connexionSchema.safeParse(saisie);
        if (!success) return null;
        try {
          const { token, user } = await appelerApi<ReponseConnexion>("gateway/login", { methode: "POST", corps: data });
          return { id: String(user.id), email: user.email, name: user.name, accessToken: token };
        } catch (erreur) {
          if (erreur instanceof ErreurApi && erreur.statut >= 400 && erreur.statut < 500) return null;
          throw new ServeurInjoignable();
        }
      },
    }),
  ],
  // Même durée que le jeton de l'API (JWT_ACCESS_TOKEN_EXPIRATION_TIME)
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/auth/login" },
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
  callbacks: {
    authorized: ({ auth: session }) => !!session,
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.accessToken = token.accessToken as string;
      return session;
    },
  },
});
