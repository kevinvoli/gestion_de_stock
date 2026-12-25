import Link from "next/link";

export const metadata = { title: "Page introuvable" };

export default function PageIntrouvable() {
  return (
    <main style={{ padding: "80px 20px", textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: 26 }}>Cette page n&apos;existe pas</h1>
      <p style={{ fontSize: 17 }}>Le lien est peut-être incomplet, ou la boutique est fermée.</p>
      <p style={{ fontSize: 17 }}>
        <Link href="/">Revenir à l&apos;accueil</Link>
      </p>
    </main>
  );
}
