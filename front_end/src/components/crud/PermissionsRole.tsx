"use client";

import { useState } from "react";
import Message from "@/components/ui/Message";
import { messageErreur, useApi, useLignes } from "@/hooks/useApi";
import { cheminApi } from "@/lib/ecrans";
import type { Ressource, Role } from "@/types/entites";

const ACTIONS = [
  { action: "read", libelle: "Lire" },
  { action: "create", libelle: "Ajouter" },
  { action: "update", libelle: "Modifier" },
  { action: "delete", libelle: "Supprimer" },
];

/** Grille des permissions d'un rôle : une ligne par ressource, une case par action. */
export default function PermissionsRole({ role }: { role: Role }) {
  const appeler = useApi();
  const { donnees: ressources, erreur: erreurChargement } = useLignes<Ressource>("administration/ressource");
  const [choisies, setChoisies] = useState(() => new Set(role.permissions.map((p) => p.id)));
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enregistre, setEnregistre] = useState(false);

  function basculer(ids: number[], actif: boolean) {
    setEnregistre(false);
    setChoisies((avant) => {
      const apres = new Set(avant);
      for (const id of ids) {
        if (actif) apres.add(id);
        else apres.delete(id);
      }
      return apres;
    });
  }

  async function enregistrer() {
    if (!appeler) return;
    setEnCours(true);
    setErreur(null);
    try {
      await appeler(cheminApi({ service: "authService", module: "rolepermission" }, String(role.id)), {
        methode: "PATCH",
        corps: { permissions: [...choisies] },
      });
      setEnregistre(true);
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnCours(false);
    }
  }

  return (
    <div className="box box-primary">
      <div className="box-header">
        <h3 className="box-title">Permissions du rôle</h3>
      </div>
      <div className="box-body table-responsive">
        <Message>{erreur ?? erreurChargement}</Message>
        {enregistre && <Message type="success">Permissions enregistrées.</Message>}
        <table className="table table-hover">
          <thead>
            <tr>
              <th>Ressource</th>
              {ACTIONS.map(({ action, libelle }) => (
                <th key={action}>{libelle}</th>
              ))}
              <th>Tout</th>
            </tr>
          </thead>
          <tbody>
            {ressources?.map(({ id, nom, permission }) => {
              const ids = permission.map((p) => p.id);
              return (
                <tr key={id}>
                  <td>{nom}</td>
                  {ACTIONS.map(({ action, libelle }) => {
                    const trouvee = permission.find((p) => p.action === action);
                    return (
                      <td key={action}>
                        {trouvee && (
                          <input
                            type="checkbox"
                            aria-label={`${libelle} ${nom}`}
                            checked={choisies.has(trouvee.id)}
                            onChange={(e) => basculer([trouvee.id], e.target.checked)}
                          />
                        )}
                      </td>
                    );
                  })}
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Tout pour ${nom}`}
                      checked={ids.length > 0 && ids.every((i) => choisies.has(i))}
                      onChange={(e) => basculer(ids, e.target.checked)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="box-footer">
        <button type="button" className="btn btn-primary" onClick={enregistrer} disabled={enCours || !ressources}>
          Enregistrer les permissions
        </button>
      </div>
    </div>
  );
}
