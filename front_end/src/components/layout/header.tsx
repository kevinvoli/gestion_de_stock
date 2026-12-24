import Link from "next/link";
import Navbar from "./navbar";

export default function Header({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="main-header">
      <Link href="/dashboard" className="logo">
        <b>Gestion</b> de stock
      </Link>
      <Navbar onMenu={onMenu} />
    </header>
  );
}
