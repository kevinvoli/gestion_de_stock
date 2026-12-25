"use client";

import { useEffect, useMemo, useState } from "react";
import { choisirMagasin, creerMagasin, type SiteBoutique } from "@/lib/magasin";
import Aside from "./aside";
import BarreBas from "./BarreBas";
import Footer from "./footer";
import Header from "./header";

/** En-tête, menus et contenu. Le contenu attend que la monnaie et le nom de la boutique soient choisis. */
export default function Cadre({ site, children }: { site: SiteBoutique; children: React.ReactNode }) {
  const [menuReduit, setMenuReduit] = useState(false);
  const magasin = useMemo(() => creerMagasin(site), [site]);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    choisirMagasin(magasin);
    setPret(true);
  }, [magasin]);

  return (
    <div
      className={menuReduit ? "sidebar-collapse" : ""}
      style={site.couleur ? ({ "--entete": site.couleur } as React.CSSProperties) : undefined}
    >
      <div className="wrapper">
        <Header magasin={magasin} onMenu={() => setMenuReduit((reduit) => !reduit)} />
        <Aside magasin={magasin} />
        {pret ? children : <div className="content-wrapper" />}
        <Footer />
        <BarreBas />
      </div>
    </div>
  );
}
