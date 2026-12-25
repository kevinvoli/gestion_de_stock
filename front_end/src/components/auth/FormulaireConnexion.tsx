"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import Message from "@/components/ui/Message";

const ERREURS: Record<string, string> = {
  serveur: "Le serveur ne répond pas. Réessayez plus tard.",
  essais: "Trop d'essais. Attendez 10 minutes, puis réessayez.",
};

export default function FormulaireConnexion({ suivante }: { suivante: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [rester, setRester] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  async function connecter(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setEnCours(true);
    const reponse = await signIn("credentials", { email, password, rester: String(rester), redirect: false });
    if (reponse?.error) {
      setErreur(ERREURS[reponse.code ?? ""] ?? "Numéro, email ou mot de passe incorrect.");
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
          <label htmlFor="email">Téléphone ou email</label>
          <input
            id="email"
            type="text"
            autoCapitalize="none"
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
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            className="form-control"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="button" className="btn btn-link btn-sm" onClick={() => setVisible(!visible)}>
            {visible ? "Cacher" : "Montrer"} le mot de passe
          </button>
        </div>
        <div className="checkbox">
          <label>
            <input type="checkbox" checked={rester} onChange={(e) => setRester(e.target.checked)} /> Rester connecté sur cet appareil
          </label>
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={enCours}>
          Se connecter
        </button>
      </form>
      <br />
      <p>
        <Link href="/auth/invitation">J&apos;ai reçu un code pour créer ma boutique</Link>
      </p>
      <p>
        <Link href="/auth/demande">Demander une boutique</Link>
      </p>
      <p className="text-muted">Mot de passe oublié ? Demandez un nouveau mot de passe à la personne qui vous a inscrit.</p>
    </>
  );
}
