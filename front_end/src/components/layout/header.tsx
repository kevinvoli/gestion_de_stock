import Link from "next/link";
import { adressePhoto } from "@/lib/api";
import type { Magasin } from "@/lib/magasin";
import Navbar from "./navbar";

export default function Header({ magasin: { nom, logoUrl }, onMenu }: { magasin: Magasin; onMenu: () => void }) {
  return (
    <header className="main-header">
      <Link href="/dashboard" className="logo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {logoUrl && <img src={adressePhoto(logoUrl)} alt="" />}
        <b>{nom}</b>
      </Link>
      <Navbar onMenu={onMenu} />
    </header>
  );
}
