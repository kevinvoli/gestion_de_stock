// Crée ou complète les fichiers .env de tous les modules.
// Usage : node scripts/init-env.mjs
// Les valeurs déjà présentes dans vos fichiers .env ne sont jamais modifiées.
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const SERVICES = [
  'module_gateway', 'module_auth', 'module_stock', 'module_log',
  'module_commande', 'module_notification', 'module_config',
];
const secret = () => randomBytes(32).toString('hex');

function lire(dossier, nom = '.env') {
  const chemin = join(racine, dossier, nom);
  const texte = existsSync(chemin) ? readFileSync(chemin, 'utf8') : '';
  const valeurs = {};
  for (const ligne of texte.split(/\r?\n/)) {
    const trouve = ligne.match(/^\s*([A-Za-z_]\w*)\s*=\s*(.*?)\s*$/);
    if (trouve) valeurs[trouve[1]] = trouve[2].replace(/^(["'])(.*)\1.*$/, '$2');
  }
  return { chemin, texte, valeurs };
}

const fichiers = Object.fromEntries(SERVICES.map((dossier) => [dossier, lire(dossier)]));

// Reprend une valeur déjà utilisée par un des services, ou la valeur par défaut
const commune = (cle, defaut) => {
  for (const { valeurs } of Object.values(fichiers)) if (cle in valeurs) return valeurs[cle];
  return process.env[cle] ?? defaut();
};

const base = {
  MYSQL_HOST: commune('MYSQL_HOST', () => 'localhost'),
  MYSQL_PORT: commune('MYSQL_PORT', () => '3306'),
  MYSQL_USER: commune('MYSQL_USER', () => 'root'),
  MYSQL_PASSWORD: commune('MYSQL_PASSWORD', () => ''),
  MYSQL_DATABASE: commune('MYSQL_DATABASE', () => 'gestion_stock'),
  SERVICE_API_KEY: commune('SERVICE_API_KEY', secret),
};

function completer({ chemin, texte, valeurs }, voulues, nom) {
  const manquantes = Object.entries(voulues).filter(([cle]) => !(cle in valeurs));
  if (manquantes.length === 0) return console.log(`${nom} : déjà complet`);
  const debut = texte && !texte.endsWith('\n') ? `${texte}\n` : texte;
  writeFileSync(chemin, debut + manquantes.map(([cle, valeur]) => `${cle}=${valeur}\n`).join(''));
  console.log(`${nom} : ajout de ${manquantes.map(([cle]) => cle).join(', ')}`);
}

for (const dossier of SERVICES) {
  const voulues = { ...base };
  if (dossier === 'module_gateway') voulues.FRONT_URL = 'http://localhost:3000';
  if (dossier === 'module_auth') {
    voulues.SECRET = secret();
    voulues.JWT_ACCESS_TOKEN_EXPIRATION_TIME = '28800';
    voulues.ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@exemple.com';
    voulues.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? randomBytes(9).toString('base64url');
  }
  completer(fichiers[dossier], voulues, `${dossier}/.env`);
}

completer(
  lire('front_end'),
  {
    NEXT_PUBLIC_API_URL: 'http://localhost:3003',
    NEXTAUTH_URL: 'http://localhost:3000',
    NEXTAUTH_SECRET: secret(),
    // Affichés dans la boutique, sur les factures et dans les messages WhatsApp
    NEXT_PUBLIC_NOM_MAGASIN: 'Notre boutique',
    NEXT_PUBLIC_DEVISE: 'FCFA',
    NEXT_PUBLIC_INDICATIF: '225',
    // Facultatifs : liens montrés dans la boutique quand ils sont remplis
    NEXT_PUBLIC_WHATSAPP: '',
    NEXT_PUBLIC_TIKTOK: '',
    NEXT_PUBLIC_FACEBOOK: '',
    NEXT_PUBLIC_INSTAGRAM: '',
  },
  'front_end/.env',
);

// Lu par docker compose, pour la base MySQL de Docker
completer(lire('.'), { DOCKER_MYSQL_PASSWORD: secret() }, '.env');
