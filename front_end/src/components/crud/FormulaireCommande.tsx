"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import Message from "@/components/ui/Message";
import { messageErreur, useApi } from "@/hooks/useApi";
import { useRelations } from "@/hooks/useRelations";
import { CANAL, cheminApi, ECRANS } from "@/lib/ecrans";
import { formaterMontant } from "@/lib/magasin";
import type { Commande, Produit } from "@/types/entites";
import ChampFormulaire from "./ChampFormulaire";

const CLE = "commandes/commandes";
const CAMPAGNES = "crm/campagnes";
const PRODUITS = "Stock/Produits";

type LigneSaisie = { cle: number; produitId: string; quantite: string; prixUnitaire: string };

/** Commande et ses lignes de produits. */
export default function FormulaireCommande({ commande }: { commande?: Commande }) {
  const router = useRouter();
  const appeler = useApi();
  const relations = useRelations(["crm/clients", "commandes/fournisseurs", CAMPAGNES, PRODUITS]);
  const prochaineCle = useRef(1);
  const nouvelleLigne = (): LigneSaisie => ({ cle: prochaineCle.current++, produitId: "", quantite: "1", prixUnitaire: "" });

  const [type, setType] = useState<string>(commande?.typeCommande ?? "vente");
  const [tiersId, setTiersId] = useState(String(commande?.clientId ?? commande?.fournisseurId ?? ""));
  const dateInitiale = commande?.date?.slice(0, 10) ?? "";
  const [date, setDate] = useState(dateInitiale);
  const [canal, setCanal] = useState<string>(commande?.canal ?? (commande ? "" : "magasin"));
  const [campagneId, setCampagneId] = useState(String(commande?.campagneId ?? ""));
  const [remise, setRemise] = useState(String(commande?.remise ?? 0));
  const [fraisLivraison, setFraisLivraison] = useState(String(commande?.fraisLivraison ?? 0));
  const [note, setNote] = useState(commande?.note ?? "");
  const [lignes, setLignes] = useState<LigneSaisie[]>(
    () =>
      commande?.details.map((d) => ({
        cle: -d.id, // négative : ne croise jamais celle d'une nouvelle ligne
        produitId: String(d.produitId),
        quantite: String(d.quantite),
        prixUnitaire: String(d.prixUnitaire),
      })) ?? [{ cle: 0, produitId: "", quantite: "1", prixUnitaire: "" }],
  );
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const vente = type === "vente";
  const total =
    lignes.reduce((t, l) => t + Number(l.quantite) * Number(l.prixUnitaire), 0) - Number(remise) + Number(fraisLivraison);
  const changerLigne = (cle: number, changement: Partial<LigneSaisie>) =>
    setLignes((ls) => ls.map((l) => (l.cle === cle ? { ...l, ...changement } : l)));

  /** Propose le prix connu du produit choisi ; il reste modifiable. */
  function choisirProduit(cle: number, produitId: string) {
    const produit = (relations[PRODUITS] as Produit[] | null)?.find((p) => String(p.id) === produitId);
    const prix = vente ? produit?.prixVente : produit?.prixAchat;
    changerLigne(cle, { produitId, ...(prix === null || prix === undefined ? {} : { prixUnitaire: String(prix) }) });
  }

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    if (!appeler) return;
    const corps = {
      typeCommande: type,
      [vente ? "clientId" : "fournisseurId"]: Number(tiersId),
      ...(vente ? { canal: canal || null, campagneId: campagneId ? Number(campagneId) : null } : {}),
      remise: Number(remise),
      fraisLivraison: Number(fraisLivraison),
      note: note || null,
      ...(date && date !== dateInitiale ? { date } : {}),
      details: lignes.map((l) => ({
        produitId: Number(l.produitId),
        quantite: Number(l.quantite),
        prixUnitaire: Number(l.prixUnitaire),
      })),
    };
    setEnCours(true);
    setErreur(null);
    try {
      await appeler(cheminApi(ECRANS[CLE], commande ? String(commande.id) : "create"), {
        methode: commande ? "PATCH" : "POST",
        corps,
      });
      router.push(`/${CLE}`);
    } catch (e) {
      setErreur(messageErreur(e));
      setEnCours(false);
    }
  }

  return (
    <form className="box box-primary" onSubmit={enregistrer}>
      <div className="box-body">
        <Message>{erreur}</Message>
        <div className="row">
          <div className="col-sm-4">
            <ChampFormulaire
              champ={{
                nom: "typeCommande",
                libelle: "Type",
                options: [
                  { valeur: "vente", libelle: "Vente à un client" },
                  { valeur: "achat", libelle: "Achat à un fournisseur" },
                ],
              }}
              valeur={type}
              onChange={(valeur) => {
                setType(valeur);
                setTiersId("");
              }}
            />
          </div>
          <div className="col-sm-4">
            <ChampFormulaire
              champ={{
                nom: "tiers",
                libelle: vente ? "Client" : "Fournisseur",
                relation: vente ? "crm/clients" : "commandes/fournisseurs",
              }}
              valeur={tiersId}
              onChange={setTiersId}
              lignes={relations[vente ? "crm/clients" : "commandes/fournisseurs"]}
            />
          </div>
          <div className="col-sm-4">
            <ChampFormulaire
              champ={{ nom: "date", libelle: "Date", type: "date", facultatif: true, aide: "Laissez vide pour maintenant." }}
              valeur={date}
              onChange={setDate}
            />
          </div>
        </div>

        {vente && (
          <div className="row">
            <div className="col-sm-4">
              <ChampFormulaire champ={{ ...CANAL, facultatif: true, vide: "Non précisé" }} valeur={canal} onChange={setCanal} />
            </div>
            <div className="col-sm-8">
              <ChampFormulaire
                champ={{ nom: "campagneId", libelle: "Live ou campagne qui a amené la vente", relation: CAMPAGNES, facultatif: true, vide: "Aucune" }}
                valeur={campagneId}
                onChange={setCampagneId}
                lignes={relations[CAMPAGNES]}
              />
            </div>
          </div>
        )}

        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Quantité</th>
                <th>Prix unitaire</th>
                <th>Montant</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {lignes.map((ligne) => (
                <tr key={ligne.cle}>
                  <td>
                    <select
                      className="form-control"
                      aria-label="Produit"
                      required
                      value={ligne.produitId}
                      onChange={(e) => choisirProduit(ligne.cle, e.target.value)}
                    >
                      <option value="">{relations[PRODUITS] ? "Choisir" : "Chargement…"}</option>
                      {relations[PRODUITS]?.map((produit) => (
                        <option key={produit.id} value={produit.id}>
                          {ECRANS[PRODUITS].nomLigne(produit)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control"
                      aria-label="Quantité"
                      required
                      min={1}
                      step={1}
                      value={ligne.quantite}
                      onChange={(e) => changerLigne(ligne.cle, { quantite: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control"
                      aria-label="Prix unitaire"
                      required
                      min={0}
                      step="0.01"
                      value={ligne.prixUnitaire}
                      onChange={(e) => changerLigne(ligne.cle, { prixUnitaire: e.target.value })}
                    />
                  </td>
                  <td>{formaterMontant(Number(ligne.quantite) * Number(ligne.prixUnitaire))}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-xs"
                      title="Retirer la ligne"
                      aria-label="Retirer la ligne"
                      disabled={lignes.length === 1}
                      onClick={() => setLignes((ls) => ls.filter((l) => l.cle !== ligne.cle))}
                    >
                      <i className="fa fa-trash" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}>
                  <button type="button" className="btn btn-default btn-sm" onClick={() => setLignes((ls) => [...ls, nouvelleLigne()])}>
                    <i className="fa fa-plus" /> Ajouter une ligne
                  </button>
                </td>
                <th colSpan={2}>Total : {formaterMontant(total)}</th>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="row">
          <div className="col-sm-4">
            <ChampFormulaire champ={{ nom: "remise", libelle: "Remise", type: "montant" }} valeur={remise} onChange={setRemise} />
          </div>
          <div className="col-sm-4">
            <ChampFormulaire
              champ={{ nom: "fraisLivraison", libelle: vente ? "Livraison payée par le client" : "Frais de livraison", type: "montant" }}
              valeur={fraisLivraison}
              onChange={setFraisLivraison}
            />
          </div>
        </div>
        <ChampFormulaire champ={{ nom: "note", libelle: "Note", type: "long", max: 1000, facultatif: true }} valeur={note} onChange={setNote} />
      </div>
      <div className="box-footer">
        <button type="submit" className="btn btn-primary" disabled={enCours || !appeler}>
          Enregistrer
        </button>{" "}
        <Link href={`/${CLE}`} className="btn btn-default">
          Annuler
        </Link>
      </div>
    </form>
  );
}
