"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export default function Navbar({ onMenu }: { onMenu: () => void }) {
  const { data: session } = useSession();

  return (
    <nav className="navbar navbar-static-top">
      <a
        href="#"
        className="sidebar-toggle"
        role="button"
        aria-label="Réduire ou agrandir le menu"
        onClick={(e) => {
          e.preventDefault();
          onMenu();
        }}
      />
      <div className="navbar-custom-menu">
        <ul className="nav navbar-nav">
          <li>
            <Link href="/notification/notification" title="Notifications" aria-label="Notifications">
              <i className="fa fa-bell-o" />
            </Link>
          </li>
          <li className="hidden-xs">
            <button type="button" className="btn btn-link" onClick={() => signOut({ callbackUrl: "/auth/login" })}>
              <i className="fa fa-sign-out" /> <span className="hidden-xs">{session?.user.name} : </span>Se déconnecter
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}
