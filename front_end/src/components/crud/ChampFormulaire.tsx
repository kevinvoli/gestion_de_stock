"use client";

import type { Champ, Ligne } from "@/lib/ecrans";
import { ECRANS } from "@/lib/ecrans";
import ChampPhoto from "./ChampPhoto";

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

const TYPES_HTML = {
  nombre: "number",
  montant: "number",
  email: "email",
  telephone: "tel",
  url: "url",
  motdepasse: "password",
  date: "date",
  texte: "text",
};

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
  // Une valeur absente de la liste (ligne ancienne, ou lecture refusée) reste choisie
  if (relation && lignes && valeur && !choix?.some((c) => c.valeur === valeur)) choix?.unshift({ valeur, libelle: `n° ${valeur}` });
  const texteAide = garder ? "Laissez vide pour garder le mot de passe actuel." : aide;

  if (type === "photo") return <ChampPhoto nom={nom} libelle={libelle} valeur={valeur} onChange={onChange} aide={aide} />;

  if (type === "ouinon") {
    return (
      <div className="checkbox">
        <label>
          <input type="checkbox" id={nom} name={nom} checked={valeur === "true"} onChange={(e) => onChange(String(e.target.checked))} /> {libelle}
        </label>
      </div>
    );
  }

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
          inputMode={type === "nombre" ? "numeric" : type === "montant" ? "decimal" : undefined}
          autoComplete={type === "motdepasse" ? "new-password" : undefined}
          {...(type === "nombre" || type === "montant" ? { min: min ?? 0, max, step: type === "nombre" ? 1 : 0.01 } : { minLength: min, maxLength: max })}
        />
      )}
      {(erreur ?? texteAide) && <span className="help-block">{erreur ?? texteAide}</span>}
    </div>
  );
}
