import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogueProvider } from "@/components/boutique/catalogue";
import Entete from "@/components/boutique/Entete";
import { PanierProvider } from "@/components/boutique/panier";
import Pied from "@/components/boutique/Pied";
import { NOM_MAGASIN } from "@/lib/magasin";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "./boutique.css";

export const metadata: Metadata = { title: NOM_MAGASIN, description: `Commandez en ligne chez ${NOM_MAGASIN}` };

/** Site des clients : pas de compte, pas de menu de gestion. */
export default function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  return (
    <CatalogueProvider>
      <PanierProvider>
        <div className="boutique">
          {/* L'en-tête et la liste lisent l'adresse, connue seulement dans le navigateur */}
          <Suspense>
            <Entete />
            <main className="b-largeur">{children}</main>
          </Suspense>
          <Pied />
        </div>
      </PanierProvider>
    </CatalogueProvider>
  );
}
