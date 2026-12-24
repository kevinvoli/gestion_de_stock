"use client";

import { signOut } from "next-auth/react";
import { useEffect } from "react";

export default function Deconnexion() {
  useEffect(() => {
    signOut({ callbackUrl: "/auth/login" });
  }, []);
  return <p>Déconnexion en cours…</p>;
}
