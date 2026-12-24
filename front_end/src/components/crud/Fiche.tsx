"use client";

import Link from "next/link";
import Message from "@/components/ui/Message";
import Page from "@/components/ui/Page";
import { useDonnees, useLignes } from "@/hooks/useApi";
import { useRelations } from "@/hooks/useRelations";
import { cheminApi, ECRANS, type Ligne } from "@/lib/ecrans";
import { formaterNombre } from "@/lib/format";
import type { Commande, Produit } from "@/types/entites";
import Valeur from "./Valeur";

function LignesCommande({ commande }: { commande: Commande }) {
  const { donnees: produits } = useLignes<Produit>("Stock/Produits");
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Produit</th>
          <th>Quantité</th>
          <th>Prix unitaire</th>
          <th>Montant</th>
        </tr>
      </thead>
      <tbody>
        {commande.details.map((d) => (
          <tr key={d.id}>
            <td>{produits?.find((p) => p.id === d.produitId)?.nom ?? `n° ${d.produitId}`}</td>
            <td>{formaterNombre(d.quantite)}</td>
            <td>{formaterNombre(d.prixUnitaire)}</td>
            <td>{formaterNombre(d.quantite * d.prixUnitaire)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Fiche({ cle, id }: { cle: string; id: string }) {
  const ecran = ECRANS[cle];
  const { donnees: ligne, erreur, chargement } = useDonnees<Ligne>(cheminApi(ecran, id));
  const relations = useRelations(ecran.colonnes.flatMap((c) => c.relation?.ecran ?? []));

  return (
    <Page titre={ecran.titre} sousTitre={`n° ${id}`} parent={{ titre: ecran.titre, href: `/${cle}` }}>
      <Message>{erreur}</Message>
      {chargement && <p>Chargement…</p>}
      {ligne && (
        <div className="box box-primary">
          <div className="box-body">
            <dl className="dl-horizontal fiche">
              {ecran.colonnes.map((colonne) => (
                <div key={colonne.titre}>
                  <dt>{colonne.titre}</dt>
                  <dd>
                    <Valeur colonne={colonne} ligne={ligne} relations={relations} />
                  </dd>
                </div>
              ))}
            </dl>
            {cle === "commandes/commandes" && <LignesCommande commande={ligne as Commande} />}
          </div>
          <div className="box-footer">
            {ecran.champs && (ecran.modifiable?.(ligne) ?? true) && (
              <Link href={`/${cle}/update/${id}`} className="btn btn-primary">
                Modifier
              </Link>
            )}{" "}
            <Link href={`/${cle}`} className="btn btn-default">
              Retour à la liste
            </Link>
          </div>
        </div>
      )}
    </Page>
  );
}
