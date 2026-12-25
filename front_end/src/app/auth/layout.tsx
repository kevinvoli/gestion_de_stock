import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Ma boutique", manifest: "/application.webmanifest", icons: { apple: "/icones/192.png" } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-connexion">
      <div className="login-box">
        <Link href="/auth/login" className="login-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icones/192.png" alt="" width={64} height={64} />
          <b>Ma boutique</b>
        </Link>
        <div className="login-box-body">{children}</div>
      </div>
    </div>
  );
}
