// Outils communs aux essais dans un vrai navigateur
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const U = process.env.FRONT_URL ?? 'http://localhost:3000';
export const API = process.env.API_URL ?? 'http://127.0.0.1:3003';
export const CAPTURES = fileURLToPath(new URL('captures', import.meta.url));
mkdirSync(CAPTURES, { recursive: true });

const env = readFileSync(new URL('../../module_auth/.env', import.meta.url), 'utf8');
const lire = (cle) => process.env[cle] ?? env.match(new RegExp(`^${cle}=(.*)$`, 'm'))?.[1].trim();
export const ADMIN_EMAIL = lire('ADMIN_EMAIL');
export const ADMIN_PASSWORD = lire('ADMIN_PASSWORD');

/** Chrome installé sur la machine, ou celui donné par CHROME */
export const ouvrirNavigateur = () =>
  chromium.launch({
    ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
    args: ['--no-sandbox', '--no-proxy-server'],
  });

const problemes = new Set();
export function ecouter(page) {
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => problemes.add(`pageerror ${e.message}`));
  page.on('response', (r) => r.status() >= 400 && problemes.add(`${r.status()} ${r.url()}`));
}

let reussis = 0;
let rates = 0;
/** Lance un essai ; en cas d'échec, garde une capture et passe au suivant. */
export async function essai(page, nom, faire) {
  try {
    await faire();
    reussis++;
    console.log('ok  ', nom);
  } catch (e) {
    rates++;
    console.log('KO  ', nom, e.message.split('\n').slice(0, 4).join(' | '));
    await page.screenshot({ path: `${CAPTURES}/ko${rates}.png` });
  }
}

export function bilan() {
  console.log(
    `${reussis} ok ${rates} ko\nRéponses en erreur vues (certaines sont voulues par les essais) :\n${[...problemes].join('\n')}`,
  );
  process.exitCode = rates ? 1 : 0;
}
