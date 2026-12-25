"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import PartagerBoutique from "@/components/accueil/PartagerBoutique";
import Apercu from "@/components/boutiques/Apercu";
import ChampFormulaire from "@/components/crud/ChampFormulaire";
import PlusDeDetails from "@/components/crud/PlusDeDetails";
import Message from "@/components/ui/Message";
import Page from "@/components/ui/Page";
import { messageErreur, useApi } from "@/hooks/useApi";
import { ErreurApi } from "@/lib/api";
import type { Champ } from "@/lib/ecrans";
import { COULEURS, magasinCourant, type Reglages } from "@/lib/magasin";

const RESEAU = "Collez le lien de votre page, ou écrivez votre nom d'utilisateur.";
const TEXTES: Champ[] = [
  { nom: "nom", libelle: "Nom de la boutique", min: 2, max: 60 },
  { nom: "slogan", libelle: "Phrase d'accueil", max: 120, facultatif: true, aide: "En grand sur la première page de votre site." },
  { nom: "presentation", libelle: "Présentation", type: "long", max: 500, facultatif: true, aide: "Ce que vous vendez, où vous livrez, vos horaires." },
];
const PHOTOS: Champ[] = [
  { nom: "logoUrl", libelle: "Logo", type: "photo", facultatif: true },
  { nom: "banniereUrl", libelle: "Grande photo d'accueil", type: "photo", facultatif: true, aide: "Sans photo, vos produits sont montrés à la place." },
];
const CONTACTS: Champ[] = [
  { nom: "whatsapp", libelle: "Numéro WhatsApp", type: "telephone", max: 20, facultatif: true, aide: "Vos clients vous écrivent à ce numéro." },
  { nom: "adresse", libelle: "Adresse", max: 255, facultatif: true },
  { nom: "tiktok", libelle: "TikTok", max: 255, facultatif: true, aide: RESEAU },
  { nom: "instagram", libelle: "Instagram", max: 255, facultatif: true, aide: RESEAU },
  { nom: "facebook", libelle: "Facebook", max: 255, facultatif: true, aide: RESEAU },
];
const PAYS: Champ[] = [
  { nom: "devise", libelle: "Monnaie", max: 10, aide: "Écrite après chaque prix." },
  { nom: "indicatif", libelle: "Indicatif du pays", max: 4, aide: "Sans le « + ». Il sert à ouvrir WhatsApp avec un numéro local." },
];

const SITES = { tiktok: "https://www.tiktok.com/@", instagram: "https://www.instagram.com/", facebook: "https://www.facebook.com/" };

/** « @awa.mode » ou « www.tiktok.com/@awa.mode » deviennent une adresse complète. */
function versLien(cle: keyof typeof SITES, saisie: string) {
  const texte = saisie.trim();
  if (!texte || /^https?:\/\//i.test(texte)) return texte.replace(/^http:/i, "https:");
  return texte.includes("/") ? `https://${texte}` : SITES[cle] + texte.replace(/^@/, "");
}

/** Apparence, textes et contacts du site de la boutique, sans toucher à un fichier. */
export default function MaBoutique() {
  const router = useRouter();
  const appeler = useApi();
  const [initiales, setInitiales] = useState<Record<string, string>>(() => {
    const { reseaux, whatsapp, ...m } = magasinCourant();
    const textes = Object.fromEntries(
      (["nom", "slogan", "presentation", "logoUrl", "banniereUrl", "couleur", "adresse", "devise", "indicatif"] as const).map((cle) => [cle, m[cle] ?? ""]),
    );
    const liens = Object.fromEntries(Object.keys(SITES).map((cle) => [cle, reseaux.find((r) => r.nom.toLowerCase() === cle)?.lien ?? ""]));
    return { ...textes, ...liens, whatsapp: whatsapp ?? "" };
  });
  const [valeurs, setValeurs] = useState(initiales);
  const [erreur, setErreur] = useState<unknown>(null);
  const [etat, setEtat] = useState<"saisie" | "envoi" | "enregistre">("saisie");

  function changer(cle: string, valeur: string) {
    setEtat("saisie");
    setValeurs((v) => ({ ...v, [cle]: valeur }));
  }

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    if (!appeler) return;
    setErreur(null);
    setEtat("envoi");
    const completes: Record<string, string> = { ...valeurs };
    for (const cle of Object.keys(SITES) as (keyof typeof SITES)[]) completes[cle] = versLien(cle, valeurs[cle]);
    const corps = Object.fromEntries(
      Object.entries(completes)
        .filter(([cle, valeur]) => valeur !== initiales[cle])
        .map(([cle, valeur]) => [cle, valeur || null]),
    ) as Reglages;
    try {
      if (Object.keys(corps).length > 0) await appeler("gateway/1?service=ServiceCommande&module=reglages", { methode: "PATCH", corps });
      setValeurs(completes);
      setInitiales(completes);
      setEtat("enregistre");
      router.refresh(); // le nom, le logo et la couleur sont aussi dans l'en-tête de l'application
    } catch (e) {
      setErreur(e);
      setEtat("saisie");
    }
  }

  const erreurs = erreur instanceof ErreurApi ? erreur.champs : {};
  const saisie = (champ: Champ) => (
    <ChampFormulaire key={champ.nom} champ={champ} valeur={valeurs[champ.nom]} onChange={(v) => changer(champ.nom, v)} erreur={erreurs[champ.nom]} />
  );
  return (
    <Page titre="Ma boutique">
      <p className="boutons">
        <Link href={magasinCourant().lien()} target="_blank" className="btn btn-default">
          <i className="fa fa-eye" aria-hidden /> Voir mon site
        </Link>
        <PartagerBoutique className="btn btn-default">
          <i className="fa fa-share-alt" aria-hidden /> Partager ma boutique
        </PartagerBoutique>
      </p>
      <form className="ma-boutique" onSubmit={enregistrer}>
        <Apercu {...valeurs} />
        <div className="box box-primary">
          <div className="box-body">
            <Message>{erreur ? messageErreur(erreur) : null}</Message>
            <fieldset className="form-group">
              <legend>Couleur</legend>
              <div className="couleurs">
                {COULEURS.map(({ nom, valeur }) => (
                  <label key={valeur}>
                    <input type="radio" name="couleur" className="sr-only" value={valeur} checked={valeurs.couleur === valeur} onChange={() => changer("couleur", valeur)} />
                    <span style={{ background: valeur }} aria-hidden />
                    {nom}
                  </label>
                ))}
              </div>
            </fieldset>
            {TEXTES.map(saisie)}
            {PHOTOS.map(saisie)}
            {CONTACTS.map(saisie)}
            <PlusDeDetails ouvrir={PAYS.some(({ nom }) => erreurs[nom])}>{PAYS.map(saisie)}</PlusDeDetails>
          </div>
          <div className="box-footer boutons">
            <button type="submit" className="btn btn-primary" disabled={etat === "envoi" || !appeler}>
              {etat === "envoi" ? "Un instant…" : "Enregistrer"}
            </button>
            <span role="status" className="text-green">
              {etat === "enregistre" && "Enregistré. Votre site est à jour."}
            </span>
          </div>
        </div>
      </form>
    </Page>
  );
}
