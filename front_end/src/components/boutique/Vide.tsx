import Link from "next/link";
import Icone, { type NomIcone } from "./Icone";

type Props = { icone?: NomIcone; titre: string; texte: string; lien?: string; action?: string; alerte?: boolean };

/** Bloc affiché quand il n'y a rien à montrer : panier vide, produit introuvable… */
export default function Vide({ icone = "sac", titre, texte, lien = "/boutique/produits", action = "Voir les produits", alerte }: Props) {
  return (
    <div className="b-vide" role={alerte ? "alert" : undefined}>
      <span className="b-pastille">
        <Icone nom={icone} />
      </span>
      <h1>{titre}</h1>
      <p>{texte}</p>
      <Link href={lien} className="b-bouton">
        {action}
        <Icone nom="fleche" />
      </Link>
    </div>
  );
}
