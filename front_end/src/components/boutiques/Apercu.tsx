import { adressePhoto } from "@/lib/api";

/** Haut du site des clients, tel qu'il sera une fois les réglages enregistrés. */
export default function Apercu({ nom, slogan, couleur, logoUrl, banniereUrl }: Record<string, string>) {
  return (
    <div className="apercu-boutique" style={{ "--couleur": couleur } as React.CSSProperties} aria-label="Aperçu de votre site">
      <div className="apercu-entete">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {logoUrl ? <img src={adressePhoto(logoUrl)} alt="" /> : <span>{nom.trim()[0]?.toUpperCase()}</span>}
        <strong>{nom || "Votre boutique"}</strong>
      </div>
      <div className="apercu-banniere">
        <div>
          <strong>{slogan || "Vos achats livrés chez vous"}</strong>
          <span className="apercu-bouton">Voir les produits</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {banniereUrl ? <img src={adressePhoto(banniereUrl)} alt="" /> : <div className="apercu-couleur" />}
      </div>
    </div>
  );
}
