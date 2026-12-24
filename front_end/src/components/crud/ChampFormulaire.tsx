"use client";

import type { Champ, Ligne } from "@/lib/ecrans";
import { ECRANS } from "@/lib/ecrans";

type Props = {
  champ: Champ;
  valeur: string;
  onChange: (valeur: string) => void;
  /** Lignes proposées quand le champ est une relation ; `null` pendant le chargement */
  lignes?: Ligne[] | null;
  erreur?: string;
  /** En modification, un mot de passe vide garde l'ancien */
  modification?: boolean;
};

const TYPES_HTML = { nombre: "number", email: "email", motdepasse: "password", date: "date", texte: "text" };

export default function ChampFormulaire({ champ, valeur, onChange, lignes, erreur, modification = false }: Props) {
  const { nom, libelle, type = "texte", options, relation, facultatif = false, min, max, aide } = champ;
  const garder = type === "motdepasse" && modification;
  const commun = {
    id: nom,
    name: nom,
    className: "form-control",
    required: !facultatif && !garder,
    value: valeur,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };
  const choix = relation
    ? (lignes ?? []).map((ligne) => ({ valeur: String(ligne.id), libelle: ECRANS[relation].nomLigne(ligne) }))
    : options;
  const texteAide = garder ? "Laissez vide pour garder le mot de passe actuel." : aide;

  return (
    <div className={`form-group ${erreur ? "has-error" : ""}`}>
      <label htmlFor={nom}>
        {libelle} {facultatif && <small className="text-muted">(facultatif)</small>}
      </label>
      {choix ? (
        <select {...commun}>
          <option value="">{relation && !lignes ? "Chargement…" : facultatif ? (champ.vide ?? "Aucun") : "Choisir"}</option>
          {choix.map((c) => (
            <option key={c.valeur} value={c.valeur}>
              {c.libelle}
            </option>
          ))}
        </select>
      ) : type === "long" ? (
        <textarea {...commun} rows={3} maxLength={max} />
      ) : (
        <input
          {...commun}
          type={TYPES_HTML[type]}
          autoComplete={type === "motdepasse" ? "new-password" : undefined}
          {...(type === "nombre" ? { min, max, step: 1 } : { minLength: min, maxLength: max })}
        />
      )}
      {(erreur ?? texteAide) && <span className="help-block">{erreur ?? texteAide}</span>}
    </div>
  );
}
