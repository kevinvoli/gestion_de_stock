"use client";

import { useState } from "react";
import Aside from "@/components/layout/aside";
import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";

export default function ApplicationLayout({ children }: { children: React.ReactNode }) {
  const [menu, setMenu] = useState("");

  // Classes d'AdminLTE : menu réduit sur ordinateur, ouvert par-dessus la page sur téléphone
  function basculerMenu() {
    const classe = window.innerWidth < 768 ? "sidebar-open" : "sidebar-collapse";
    setMenu((actuel) => (actuel === classe ? "" : classe));
  }

  return (
    <div className={menu}>
      <div className="wrapper">
        <Header onMenu={basculerMenu} />
        <Aside onNavigation={() => setMenu((actuel) => (actuel === "sidebar-open" ? "" : actuel))} />
        {children}
        <Footer />
      </div>
    </div>
  );
}
