"use client";

import Link from "next/link";
import { useState } from "react";
import { ADRESSE, NOM_BOUTIQUE, RESPONSABLE, TELEPHONE } from "@/components/boutiques/champs";
import FormulaireSimple from "@/components/boutiques/FormulaireSimple";
import Invitation from "@/components/boutiques/Invitation";
import Confirmation from "@/components/ui/Confirmation";
import Message from "@/components/ui/Message";
import Page from "@/components/ui/Page";
import { messageErreur, useApi, useDonnees } from "@/hooks/useApi";
import { BOUTIQUE_PRINCIPALE, type Champ } from "@/lib/ecrans";
import { formaterDate, formaterJour } from "@/lib/format";
import { lienWhatsapp } from "@/lib/magasin";
import type { Boutique } from "@/types/entites";

const MOT_DE_PASSE: Champ = { nom: "password", libelle: "Nouveau mot de passe", min: 8, max: 72, aide: "8 caractères au moins. Donnez-le ensuite à la personne." };
const SLUG: Champ = { nom: "slug", libelle: "Adresse du site", min: 2, max: 40, aide: "Lettres sans accent, chiffres et tirets. Un ancien lien ne marchera plus." };

const GROUPES: { titre: string; statuts: Boutique["statut"][] }[] = [
  { titre: "Demandes à traiter", statuts: ["demandée"] },
  { titre: "Invitations en attente", statuts: ["invitée", "préparation"] },
  { titre: "Boutiques ouvertes", statuts: ["active", "suspendue"] },
];

type Saisie = { type: "inscrire" } | { type: "modifier" | "acces"; boutique: Boutique };
type Demande = { boutique: Boutique; titre: string; texte: string; bouton: string; faire: () => Promise<unknown> };

/** Le super administrateur inscrit les boutiques, traite les demandes et suspend ou rouvre un accès. */
export default function PageBoutiques() {
  const appel = useApi();
  const { donnees: boutiques, erreur, recharger } = useDonnees<Boutique[]>("boutiques");
  const [saisie, setSaisie] = useState<Saisie | null>(null);
  const [invitation, setInvitation] = useState<(Boutique & { code: string }) | null>(null);
  const [demande, setDemande] = useState<Demande | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreurAction, setErreurAction] = useState<string | null>(null);
  const [fait, setFait] = useState<string | null>(null);

  async function agir(faire: () => Promise<unknown>) {
    setEnCours(true);
    setErreurAction(null);
    setFait(null);
    try {
      await faire();
      await recharger();
    } catch (e) {
      setErreurAction(messageErreur(e));
    } finally {
      setEnCours(false);
      setDemande(null);
    }
  }

  if (!appel) return <Page titre="Boutiques">Chargement…</Page>;
  const appeler = appel;

  const inviter = (id: number) => agir(async () => setInvitation(await appeler(`boutiques/${id}/invitation`, { methode: "POST" })));
  const changerStatut = (id: number, statut: string) => () => appeler(`boutiques/${id}`, { methode: "PATCH", corps: { statut } });
  const ouvrir = (nouvelle: Saisie) => {
    setInvitation(null);
    setFait(null);
    setSaisie(nouvelle);
  };

  function boutons(boutique: Boutique) {
    const { id, nom, statut, telephone } = boutique;
    const enAttente = statut === "demandée" || statut === "invitée" || statut === "préparation";
    return (
      <div className="boutons">
        {enAttente && (
          <button type="button" className="btn btn-success btn-sm" disabled={enCours} onClick={() => inviter(id)}>
            <i className="fa fa-check" aria-hidden /> {statut === "demandée" ? "Accepter" : "Nouveau code"}
          </button>
        )}
        {(statut === "demandée" || statut === "invitée") && (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() =>
              setDemande({
                boutique,
                titre: statut === "demandée" ? "Refuser la demande" : "Annuler l'invitation",
                texte: `« ${nom} » sera retirée de la liste. Aucune boutique n'a encore été créée.`,
                bouton: statut === "demandée" ? "Refuser" : "Annuler l'invitation",
                faire: () => appeler(`boutiques/${id}`, { methode: "DELETE" }),
              })
            }
          >
            <i className="fa fa-times" aria-hidden /> {statut === "demandée" ? "Refuser" : "Annuler l'invitation"}
          </button>
        )}
        {statut === "active" && (
          <Link href={`/boutique/${boutique.slug}`} target="_blank" className="btn btn-default btn-sm">
            <i className="fa fa-external-link" aria-hidden /> Voir le site
          </Link>
        )}
        <button type="button" className="btn btn-primary btn-sm" onClick={() => ouvrir({ type: "modifier", boutique })}>
          <i className="fa fa-pencil" aria-hidden /> Modifier
        </button>
        {!enAttente && id !== BOUTIQUE_PRINCIPALE && (
          <>
            <button type="button" className="btn btn-default btn-sm" onClick={() => ouvrir({ type: "acces", boutique })}>
              <i className="fa fa-key" aria-hidden /> Nouveau mot de passe
            </button>
            {statut === "active" ? (
              <button
                type="button"
                className="btn btn-warning btn-sm"
                onClick={() =>
                  setDemande({
                    boutique,
                    titre: `Suspendre ${nom}`,
                    texte: "Son site et ses connexions s'arrêtent tout de suite. Rien n'est effacé : vous pourrez la rouvrir.",
                    bouton: "Suspendre",
                    faire: changerStatut(id, "suspendue"),
                  })
                }
              >
                <i className="fa fa-pause" aria-hidden /> Suspendre
              </button>
            ) : (
              <button type="button" className="btn btn-success btn-sm" disabled={enCours} onClick={() => agir(changerStatut(id, "active"))}>
                <i className="fa fa-play" aria-hidden /> Rouvrir
              </button>
            )}
          </>
        )}
        {telephone && (
          <a href={lienWhatsapp(telephone, "Bonjour,")} target="_blank" rel="noreferrer" className="btn btn-default btn-sm">
            <i className="fa fa-whatsapp" aria-hidden /> Écrire
          </a>
        )}
      </div>
    );
  }

  function formulaire(ouverte: Saisie) {
    const fermer = () => setSaisie(null);
    if (ouverte.type === "inscrire") {
      return (
        <FormulaireSimple
          key="inscrire"
          champs={[
            NOM_BOUTIQUE,
            ADRESSE,
            { ...RESPONSABLE, libelle: "Personne qui tiendra la boutique" },
            { ...TELEPHONE, aide: "Son numéro lui servira à valider l'invitation, puis à se connecter." },
          ]}
          bouton="Inscrire et créer l'invitation"
          onAnnuler={fermer}
          onEnvoyer={async ({ adresse, ...infos }) => {
            const corps = { ...infos, adresse: adresse || null };
            setInvitation(await appeler<Boutique & { code: string }>("boutiques", { methode: "POST", corps }));
            fermer();
            await recharger();
          }}
        />
      );
    }
    const { boutique } = ouverte;
    if (ouverte.type === "acces") {
      return (
        <FormulaireSimple
          key={`acces${boutique.id}`}
          champs={[MOT_DE_PASSE]}
          bouton="Changer le mot de passe"
          onAnnuler={fermer}
          onEnvoyer={async (corps) => {
            await appeler(`boutiques/${boutique.id}/acces`, { methode: "POST", corps });
            fermer();
            setFait(`Le mot de passe de ${boutique.responsable ?? boutique.nom} est changé. Ses appareils connectés doivent se reconnecter.`);
          }}
        />
      );
    }
    const { nom, adresse, responsable, telephone, slug } = boutique;
    const creee = boutique.statut === "active" || boutique.statut === "suspendue";
    const champs = [NOM_BOUTIQUE, ADRESSE, ...(boutique.id === BOUTIQUE_PRINCIPALE ? [] : [RESPONSABLE]), ...(creee ? [] : [TELEPHONE]), SLUG];
    return (
      <FormulaireSimple
        key={`modifier${boutique.id}`}
        champs={champs}
        initiales={{ nom, adresse, responsable, telephone, slug }}
        bouton="Enregistrer"
        onAnnuler={fermer}
        onEnvoyer={async ({ adresse, ...infos }) => {
          await appeler(`boutiques/${boutique.id}`, { methode: "PATCH", corps: { ...infos, adresse: adresse || null } });
          fermer();
          await recharger();
        }}
      />
    );
  }

  return (
    <Page titre="Boutiques">
      <Message>{erreur ?? erreurAction}</Message>
      <Message type="success">{fait}</Message>
      {invitation && <Invitation boutique={invitation} onFermer={() => setInvitation(null)} />}
      {saisie ? (
        <div className="box box-primary">
          <div className="box-header">
            <h2 className="box-title">
              {saisie.type === "inscrire" ? "Inscrire une boutique" : saisie.type === "acces" ? `Mot de passe de « ${saisie.boutique.nom} »` : `Modifier « ${saisie.boutique.nom} »`}
            </h2>
          </div>
          <div className="box-body">{formulaire(saisie)}</div>
        </div>
      ) : (
        !invitation && (
          <p>
            <button type="button" className="btn btn-primary" onClick={() => ouvrir({ type: "inscrire" })}>
              <i className="fa fa-plus" aria-hidden /> Inscrire une boutique
            </button>
          </p>
        )
      )}
      {!boutiques && !erreur && <p>Chargement…</p>}
      {boutiques &&
        GROUPES.map(({ titre, statuts }) => {
          const lignes = boutiques.filter((b) => statuts.includes(b.statut));
          return (
            lignes.length > 0 && (
              <section key={titre}>
                <h2 className="titre-groupe">
                  {titre} ({lignes.length})
                </h2>
                <div className="cartes-boutiques">
                  {lignes.map((b) => (
                    <article key={b.id} className="box">
                      <div className="box-body">
                        <h3>
                          {b.nom} {b.statut === "suspendue" && <span className="label label-warning">Suspendue</span>}
                          {b.id === BOUTIQUE_PRINCIPALE && <span className="label label-info">La vôtre</span>}
                        </h3>
                        <p>
                          {[b.responsable, b.telephone, b.adresse].filter(Boolean).join(", ")}
                          <br />
                          <span className="text-muted">
                            {b.statut === "demandée"
                              ? `Demandée le ${formaterDate(b.createdAt)}`
                              : b.statut === "invitée" && b.codeExpire
                                ? `Code valable jusqu'au ${formaterDate(b.codeExpire)}`
                                : `/boutique/${b.slug}, inscrite le ${formaterJour(b.createdAt)}`}
                          </span>
                        </p>
                        {b.message && <blockquote className="texte-saisi">{b.message}</blockquote>}
                        {boutons(b)}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )
          );
        })}
      <p className="text-muted">
        Une personne peut aussi demander une boutique sur la page <Link href="/auth/demande">Demander une boutique</Link>. Rien ne s&apos;ouvre sans votre
        accord, et vous ne voyez ici ni ses ventes ni ses clients.
      </p>
      {demande && (
        <Confirmation {...demande} enCours={enCours} onConfirmer={() => agir(demande.faire)} onFermer={() => setDemande(null)} />
      )}
    </Page>
  );
}
