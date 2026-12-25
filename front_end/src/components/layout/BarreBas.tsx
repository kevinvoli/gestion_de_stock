"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ONGLETS = [
  { href: "/dashboard", titre: "Accueil", icone: "home" },
  { href: "/commandes/commandes", titre: "Commandes", icone: "shopping-cart" },
  { href: "/Stock/Produits", titre: "Produits", icone: "cubes" },
  { href: "/crm/clients", titre: "Clients", icone: "users" },
  { href: "/plus", titre: "Plus", icone: "th-large" },
];

/** Menu du téléphone, sous le pouce. Les autres écrans sont dans « Plus ». */
export default function BarreBas() {
  const chemin = usePathname();
  const ouvert = ONGLETS.find(({ href }) => chemin === href || chemin.startsWith(`${href}/`)) ?? ONGLETS[4];
  return (
    <nav className="barre-bas visible-xs" aria-label="Menu principal">
      {ONGLETS.map(({ href, titre, icone }) => (
        <Link key={href} href={href} aria-current={href === ouvert.href ? "page" : undefined}>
          <i className={`fa fa-${icone}`} aria-hidden />
          {titre}
        </Link>
      ))}
    </nav>
  );
}
