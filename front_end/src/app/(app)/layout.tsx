import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import Cadre from "@/components/layout/Cadre";
import { appelerApi } from "@/lib/api";
import { BOUTIQUE_PRINCIPALE } from "@/lib/ecrans";
import type { SiteBoutique } from "@/lib/magasin";

export const metadata: Metadata = {
  title: "Ma boutique : gestion",
  manifest: "/application.webmanifest",
  appleWebApp: { capable: true, title: "Ma boutique" },
  icons: { apple: "/icones/192.png" },
};
export const viewport: Viewport = { themeColor: "#1a2226" };

/** Espace de gestion de la boutique du compte connecté. */
export default async function ApplicationLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.boutique) redirect("/auth/login");
  const { id, slug, nom } = session.boutique;
  const site = await appelerApi<SiteBoutique>(`boutique/${slug}`).catch(() => ({
    slug,
    principale: id === BOUTIQUE_PRINCIPALE,
    nomParDefaut: nom,
  }));
  return <Cadre site={site}>{children}</Cadre>;
}
