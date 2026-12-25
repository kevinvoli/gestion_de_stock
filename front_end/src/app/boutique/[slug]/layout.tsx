import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { CatalogueProvider } from "@/components/boutique/catalogue";
import Entete from "@/components/boutique/Entete";
import { MagasinProvider } from "@/components/boutique/magasin";
import { PanierProvider } from "@/components/boutique/panier";
import Pied from "@/components/boutique/Pied";
import { appelerApi, ErreurApi } from "@/lib/api";
import { creerMagasin, type SiteBoutique } from "@/lib/magasin";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "./boutique.css";

type Props = { params: Promise<{ slug: string }> };

const lireSite = cache(async (slug: string) => {
  try {
    return await appelerApi<SiteBoutique>(`boutique/${encodeURIComponent(slug)}`);
  } catch (erreur) {
    if (erreur instanceof ErreurApi && erreur.statut === 404) notFound();
    throw erreur;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { nom, slogan } = creerMagasin(await lireSite((await params).slug));
  return { title: nom, description: slogan ?? `Commandez en ligne chez ${nom}` };
}

/** Site des clients d'une boutique : pas de compte, pas de menu de gestion. */
export default async function BoutiqueLayout({ params, children }: Props & { children: React.ReactNode }) {
  const site = await lireSite((await params).slug);
  return (
    <MagasinProvider site={site}>
      <CatalogueProvider>
        <PanierProvider>
          <div className="boutique" style={{ "--couleur": creerMagasin(site).couleur } as React.CSSProperties}>
            {/* L'en-tête et la liste lisent l'adresse, connue seulement dans le navigateur */}
            <Suspense>
              <Entete />
              <main className="b-largeur">{children}</main>
            </Suspense>
            <Pied />
          </div>
        </PanierProvider>
      </CatalogueProvider>
    </MagasinProvider>
  );
}
