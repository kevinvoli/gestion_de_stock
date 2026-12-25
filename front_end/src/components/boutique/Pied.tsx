"use client";

import Link from "next/link";
import { useMagasin } from "./magasin";

const LOGOS = {
  TikTok: "M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z",
  Facebook: "M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z",
  Instagram:
    "M9 4h6a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3zm3 2.4a3.6 3.6 0 1 1 0 7.2 3.6 3.6 0 0 1 0-7.2zm0 2a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z",
};

export default function Pied() {
  const { nom, adresse, reseaux, lien, contacter } = useMagasin();
  const whatsapp = contacter("Bonjour, j'ai une question sur un produit.");
  return (
    <footer className="b-pied b-largeur">
      <div>
        <p>
          <strong>{nom}</strong>
          <br />
          {adresse && (
            <>
              {adresse}
              <br />
            </>
          )}
          Aucun paiement en ligne. Le magasin vous contacte pour confirmer chaque commande.
        </p>
        <nav aria-label="Liens utiles">
          <Link href={lien("/produits")}>Produits</Link>
          <Link href={lien("/suivi")}>Suivre ma commande</Link>
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noreferrer">
              Écrire sur WhatsApp
            </a>
          )}
        </nav>
        {reseaux.length > 0 && (
          <ul aria-label="Réseaux sociaux">
            {reseaux.map(({ nom, lien }) => (
              <li key={nom}>
                <a href={lien} target="_blank" rel="noreferrer" aria-label={nom}>
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <path fill="currentColor" fillRule="evenodd" d={LOGOS[nom]} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  );
}
