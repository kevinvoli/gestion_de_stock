"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import Message from "@/components/ui/Message";

export default function FormulaireConnexion({ suivante }: { suivante: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  async function connecter(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setEnCours(true);
    const reponse = await signIn("credentials", { email, password, redirect: false });
    if (reponse?.error) {
      setErreur(reponse.code === "serveur" ? "Le serveur ne répond pas. Réessayez plus tard." : "Email ou mot de passe incorrect.");
      setEnCours(false);
      return;
    }
    router.replace(suivante);
  }

  return (
    <>
      <p className="login-box-msg">Connectez-vous pour continuer</p>
      <Message>{erreur}</Message>
      <form onSubmit={connecter}>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            className="form-control"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className="form-control"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={enCours}>
          Se connecter
        </button>
      </form>
      <br />
      <p>
        <Link href="/auth/register">Créer un compte</Link>
      </p>
      <p className="text-muted">Mot de passe oublié ? Demandez à un administrateur de le changer.</p>
    </>
  );
}
