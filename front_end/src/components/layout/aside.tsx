"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { ECRANS, MENU } from "@/lib/ecrans";

const titreEcran = (cle: string) => ECRANS[cle]?.titre ?? "Journal des services";

const PAGES = [
  { cle: "dashboard", titre: "Tableau de bord", icone: "dashboard" },
  { cle: "indicateurs", titre: "Indicateurs", icone: "line-chart" },
];

export default function Aside({ onNavigation }: { onNavigation: () => void }) {
  const { data: session } = useSession();
  const chemin = usePathname();
  const actif = (cle: string) => chemin === `/${cle}` || chemin.startsWith(`/${cle}/`);
  // Groupes ouverts ou fermés à la main ; sinon le groupe de la page affichée est ouvert
  const [choix, setChoix] = useState<Record<string, boolean>>({});

  return (
    <aside className="main-sidebar">
      <section className="sidebar">
        <div className="user-panel">
          <div className="pull-left image">
            <i className="fa fa-user-circle fa-3x text-muted" />
          </div>
          <div className="pull-left info">
            <p>{session?.user.name}</p>
            <small>{session?.user.email}</small>
          </div>
        </div>
        <ul className="sidebar-menu">
          {PAGES.map(({ cle, titre, icone }) => (
            <li key={cle} className={actif(cle) ? "active" : ""}>
              <Link href={`/${cle}`} onClick={onNavigation}>
                <i className={`fa fa-${icone}`} /> <span>{titre}</span>
              </Link>
            </li>
          ))}
          {MENU.map(({ titre, icone, ecrans }) => {
            const ouvert = choix[titre] ?? ecrans.some(actif);
            return (
              <li key={titre} className={`treeview ${ouvert ? "active" : ""}`}>
                <a
                  href="#"
                  role="button"
                  aria-expanded={ouvert}
                  onClick={(e) => {
                    e.preventDefault();
                    setChoix((c) => ({ ...c, [titre]: !ouvert }));
                  }}
                >
                  <i className={`fa fa-${icone}`} /> <span>{titre}</span> <i className="fa fa-angle-left pull-right" />
                </a>
                <ul className="treeview-menu" style={{ display: ouvert ? "block" : undefined }}>
                  {ecrans.map((cle) => (
                    <li key={cle} className={actif(cle) ? "active" : ""}>
                      <Link href={`/${cle}`} onClick={onNavigation}>
                        <i className="fa fa-circle-o" /> {titreEcran(cle)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
          <li>
            <Link href="/boutique" target="_blank">
              <i className="fa fa-external-link" /> <span>Voir la boutique</span>
            </Link>
          </li>
        </ul>
      </section>
    </aside>
  );
}
