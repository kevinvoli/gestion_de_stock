// Outils communs aux tests lancés à travers la gateway
import assert from 'node:assert/strict';

const API = process.env.API_URL ?? 'http://127.0.0.1:3003';
export const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
export const suffixe = Date.now().toString(36);
export const MDP = 'motdepasse-test';

export async function appel(methode, chemin, { token, corps, entetes = {} } = {}) {
  const reponse = await fetch(`${API}/${chemin}`, {
    method: methode,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...entetes,
    },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  return { statut: reponse.status, corps: await reponse.json().catch(() => null) };
}

export const ressource = (token, service, module) => {
  const cible = `?service=${service}&module=${module}`;
  return {
    lister: () => appel('GET', `gateway${cible}`, { token }),
    lire: (id) => appel('GET', `gateway/${id}${cible}`, { token }),
    creer: (corps) => appel('POST', `gateway/create${cible}`, { token, corps }),
    modifier: (id, corps) => appel('PATCH', `gateway/${id}${cible}`, { token, corps }),
    supprimer: (id) => appel('DELETE', `gateway/${id}${cible}`, { token }),
  };
};

export const connexion = async (email, password) =>
  (await appel('POST', 'gateway/login', { corps: { email, password } })).corps?.token;

export const attendre = async (condition) => {
  for (let i = 0; i < 30; i++) {
    const valeur = await condition();
    if (valeur) return valeur;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.fail('condition non remplie après 3 secondes');
};

export const ok = (reponse) => {
  assert.ok(reponse.statut < 300, `réponse ${reponse.statut} : ${JSON.stringify(reponse.corps)}`);
  return reponse.corps;
};
