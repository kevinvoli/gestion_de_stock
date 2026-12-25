"use client";

import { useState } from "react";
import { messageErreur, useApi } from "@/hooks/useApi";
import { adressePhoto } from "@/lib/api";
import { reduirePhoto } from "@/lib/photo";

type Props = { nom: string; libelle: string; valeur: string; onChange: (url: string) => void; aide?: string };

/** Photo prise avec le téléphone ou choisie dans la galerie. Elle est envoyée tout de suite. */
export default function ChampPhoto({ nom, libelle, valeur, onChange, aide }: Props) {
  const appeler = useApi();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function envoyer(e: React.ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    e.target.value = ""; // la même photo peut être choisie deux fois de suite
    if (!fichier || !appeler) return;
    setEnvoi(true);
    setErreur(null);
    try {
      const corps = new FormData();
      corps.append("photo", await reduirePhoto(fichier), "photo.jpg");
      onChange((await appeler<{ url: string }>("photos", { methode: "POST", corps })).url);
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <fieldset className={`form-group champ-photo ${erreur ? "has-error" : ""}`}>
      <legend>{libelle}</legend>
      <div className="champ-photo-cadre">
        {valeur ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={adressePhoto(valeur)} alt="Photo choisie" />
        ) : (
          <i className="fa fa-picture-o" aria-hidden />
        )}
      </div>
      <div className="boutons">
        <label className="btn btn-primary visible-xs-inline-block">
          <i className="fa fa-camera" aria-hidden /> Prendre une photo
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={envoyer} disabled={envoi} />
        </label>
        <label className="btn btn-default">
          <i className="fa fa-picture-o" aria-hidden /> Choisir une photo
          <input id={nom} type="file" accept="image/*" className="sr-only" onChange={envoyer} disabled={envoi} />
        </label>
        {valeur && (
          <button type="button" className="btn btn-link" onClick={() => onChange("")}>
            Enlever la photo
          </button>
        )}
      </div>
      <span className="help-block" role="status">
        {erreur ?? (envoi ? "Envoi de la photo…" : aide)}
      </span>
    </fieldset>
  );
}
