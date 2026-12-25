import type { Produit } from "./catalogue";
import Photo from "./Photo";

/** Trois produits posés sur l'aplat de couleur des bannières */
export default function Vitrine({ produits }: { produits: Produit[] }) {
  const avecPhoto = [...produits].sort((a, b) => Number(!!b.imageUrl) - Number(!!a.imageUrl)).slice(0, 3);
  return (
    <div className="b-vitrine" aria-hidden>
      {avecPhoto.map(({ id, nom, imageUrl }) => (
        <Photo key={id} nom={nom} imageUrl={imageUrl} />
      ))}
    </div>
  );
}
