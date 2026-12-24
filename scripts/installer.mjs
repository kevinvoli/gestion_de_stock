// Installe les dépendances de tous les modules et du frontend.
// Usage : node scripts/installer.mjs
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const dossiers = readdirSync(racine).filter((nom) => nom.startsWith('module_') || nom === 'front_end');

for (const dossier of dossiers) {
  console.log(`\n${dossier}`);
  const { status } = spawnSync('npm install', { cwd: join(racine, dossier), stdio: 'inherit', shell: true });
  if (status !== 0) process.exit(status ?? 1);
}
