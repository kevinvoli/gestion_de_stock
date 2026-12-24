import Icone, { type NomIcone } from "./Icone";

/** Uniquement ce que le site fait vraiment : pas de délai ni de garantie promis à la place du magasin. */
export const ENGAGEMENTS: { icone: NomIcone; titre: string; texte: string }[] = [
  { icone: "camion", titre: "Livraison", texte: "Les frais vous sont donnés avant l'envoi" },
  { icone: "especes", titre: "Rien à payer en ligne", texte: "Vous réglez directement avec le magasin" },
  { icone: "colis", titre: "Commande suivie", texte: "Un lien vous montre où elle en est" },
  { icone: "personne", titre: "Sans compte", texte: "Votre nom et votre téléphone suffisent" },
];

export default function Engagements() {
  return (
    <ul className="b-engagements">
      {ENGAGEMENTS.map(({ icone, titre, texte }) => (
        <li key={titre}>
          <Icone nom={icone} />
          <div>
            <strong>{titre}</strong>
            <p>{texte}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
