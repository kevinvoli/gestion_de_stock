import type { Metadata } from "next";
import Entete from "@/components/boutique/Entete";
import { PanierProvider } from "@/components/boutique/panier";
import { NOM_MAGASIN } from "@/lib/magasin";
import "./boutique.css";

export const metadata: Metadata = { title: NOM_MAGASIN, description: `Commandez en ligne chez ${NOM_MAGASIN}` };

/** Site des clients : pas de compte, pas de menu de gestion. */
export default function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  return (
    <PanierProvider>
      <div className="boutique">
        <Entete />
        <main>{children}</main>
        <footer>Aucun paiement en ligne. Le magasin vous contacte pour confirmer chaque commande.</footer>
      </div>
    </PanierProvider>
  );
}
