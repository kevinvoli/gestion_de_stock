"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import Page from "@/components/ui/Page";
import { menuPour, titreEcran } from "@/lib/ecrans";
import { magasinCourant } from "@/lib/magasin";

/** Tous les écrans, pour le téléphone où le menu de gauche n'existe pas. */
export default function PagePlus() {
  const { data: session } = useSession();
  return (
    <Page titre="Plus">
      <ul className="menu-plus">
        <li>
          <Link href="/indicateurs">
            <i className="fa fa-line-chart" aria-hidden /> Indicateurs
          </Link>
        </li>
        <li>
          <Link href={magasinCourant().lien()}>
            <i className="fa fa-external-link" aria-hidden /> Voir le site des clients
          </Link>
        </li>
      </ul>
      {session &&
        menuPour(session.boutique.id).map(({ titre, icone, ecrans }) => (
          <section key={titre}>
            <h2 className="titre-groupe">{titre}</h2>
            <ul className="menu-plus">
              {ecrans.map((cle) => (
                <li key={cle}>
                  <Link href={`/${cle}`}>
                    <i className={`fa fa-${icone}`} aria-hidden /> {titreEcran(cle)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      <button type="button" className="btn btn-default btn-block" onClick={() => signOut({ callbackUrl: "/auth/login" })}>
        <i className="fa fa-sign-out" aria-hidden /> Se déconnecter ({session?.user.name})
      </button>
    </Page>
  );
}
