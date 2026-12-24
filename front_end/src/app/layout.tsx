import type { Metadata } from "next";
import "@/app/globals.css";
import "@/styles/bootstrap/css/bootstrap.min.css";
import "font-awesome/css/font-awesome.min.css";
import "@/styles/dist/css/AdminLTE.min.css";
import "@/styles/dist/css/skins/_all-skins.min.css";
import "@/styles/main.css";
import SessionProviderWrapper from "@/components/SessionProviderWrapper";

export const metadata: Metadata = {
  title: "Gestion de stock",
  description: "Produits, commandes et mouvements de stock",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className="skin-blue">
        <SessionProviderWrapper>{children}</SessionProviderWrapper>
      </body>
    </html>
  );
}
