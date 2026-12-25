"use client";

import Link from "next/link";
import { adressePhoto } from "@/lib/api";
import { magasinCourant } from "@/lib/magasin";
import type { Produit } from "@/types/entites";

/** Photo et gestes courants : recevoir du stock, en retirer, voir le produit comme un client. */
export default function FicheProduit({ ligne: { id, imageUrl, enVente, prixVente } }: { ligne: Produit }) {
  const mouvement = (typeMouvement: string) => `/Stock/mouvements_stock/add?${new URLSearchParams({ typeMouvement, produitId: String(id) })}`;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {imageUrl && <img src={adressePhoto(imageUrl)} alt="" className="photo-fiche" />}
      <p className="boutons">
        <Link href={mouvement("entrée")} className="btn btn-success">
          <i className="fa fa-plus" aria-hidden /> Ajouter du stock
        </Link>
        <Link href={mouvement("sortie")} className="btn btn-default">
          <i className="fa fa-minus" aria-hidden /> Retirer du stock
        </Link>
        {enVente && prixVente !== null && (
          <Link href={magasinCourant().lien(`/produits/${id}`)} target="_blank" className="btn btn-default">
            <i className="fa fa-eye" aria-hidden /> Voir comme un client
          </Link>
        )}
      </p>
    </>
  );
}
