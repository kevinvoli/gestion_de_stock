"use client";

import Link from "next/link";
import { GestesCourants, PremiersPas } from "@/components/accueil/Gestes";
import InstallerApplication from "@/components/accueil/InstallerApplication";
import Message from "@/components/ui/Message";
import Page from "@/components/ui/Page";
import { useLignes } from "@/hooks/useApi";
import { relanceAFaire } from "@/lib/ecrans";
import { formaterNombre } from "@/lib/format";
import type { Commande, Interaction, Livraison, Notification, Produit } from "@/types/entites";

type Chargement<T> = { donnees: T[] | null; erreur: string | null; incomplet: boolean };

/** Nombre de lignes, « … » pendant le chargement, « – » si l'utilisateur ne peut pas les lire,
 * « + » si d'anciennes lignes ne sont pas comptées. */
const compter = <T,>({ donnees, erreur, incomplet }: Chargement<T>, garder: (ligne: T) => boolean = () => true) =>
  donnees ? formaterNombre(donnees.filter(garder).length) + (incomplet ? " +" : "") : erreur ? "–" : "…";

const stockBas = (p: Produit) => p.stockActuel <= p.seuilAlerte;

export default function TableauDeBord() {
  const produits = useLignes<Produit>("Stock/Produits");
  const commandes = useLignes<Commande>("commandes/commandes");
  const notifications = useLignes<Notification>("notification/notification");

  const livraisons = useLignes<Livraison>("commandes/livraisons");
  const echanges = useLignes<Interaction>("crm/echanges");

  const cartes = [
    { titre: "Produits", valeur: compter(produits), couleur: "aqua", icone: "cubes", href: "/Stock/Produits" },
    { titre: "Produits en stock bas", valeur: compter(produits, stockBas), couleur: "red", icone: "warning", href: "/Stock/Produits" },
    {
      titre: "Commandes en attente",
      valeur: compter(commandes, (c) => c.statut === "en attente"),
      couleur: "yellow",
      icone: "shopping-cart",
      href: "/commandes/commandes?q=en attente",
    },
    {
      titre: "Livraisons à faire",
      valeur: compter(livraisons, (l) => l.statut === "prévue" || l.statut === "en cours"),
      couleur: "blue",
      icone: "truck",
      href: "/commandes/livraisons",
    },
    { titre: "Clients à recontacter", valeur: compter(echanges, relanceAFaire), couleur: "purple", icone: "phone", href: "/crm/echanges" },
    {
      titre: "Notifications non lues",
      valeur: compter(notifications, (n) => n.status === "non-lu"),
      couleur: "green",
      icone: "bell",
      href: "/notification/notification",
    },
  ];
  const aSurveiller = produits.donnees?.filter(stockBas).sort((a, b) => a.stockActuel - b.stockActuel);

  return (
    <Page titre="Accueil">
      <InstallerApplication />
      {produits.donnees?.length === 0 && <PremiersPas />}
      <GestesCourants />
      <div className="row">
        {cartes.map(({ titre, valeur, couleur, icone, href }) => (
          <div className="col-lg-4 col-xs-6" key={titre}>
            <div className={`small-box bg-${couleur}`}>
              <div className="inner">
                <h3>{valeur}</h3>
                <p>{titre}</p>
              </div>
              <div className="icon">
                <i className={`fa fa-${icone}`} />
              </div>
              <Link href={href} className="small-box-footer">
                Voir <i className="fa fa-arrow-circle-right" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="box">
        <div className="box-header">
          <h3 className="box-title">Produits à réapprovisionner</h3>
        </div>
        <div className="box-body table-responsive">
          <Message>{produits.erreur}</Message>
          {aSurveiller?.length === 0 && <p className="text-muted">Aucun produit sous son seuil d&apos;alerte.</p>}
          {!!aSurveiller?.length && (
            <table className="table en-fiches">
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Stock</th>
                  <th>Seuil d&apos;alerte</th>
                </tr>
              </thead>
              <tbody>
                {aSurveiller.map((p) => (
                  <tr key={p.id}>
                    <td className="titre-fiche">
                      <Link href={`/Stock/Produits/show/${p.id}`}>{p.nom}</Link>
                    </td>
                    <td data-titre="Stock">
                      <span className="label label-danger">{formaterNombre(p.stockActuel)}</span>
                    </td>
                    <td data-titre="Seuil d'alerte">{formaterNombre(p.seuilAlerte)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Page>
  );
}
