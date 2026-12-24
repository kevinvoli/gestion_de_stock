// Démarre tous les services et le frontend en mode développement, dans un seul terminal.
// Usage : node scripts/demarrer.mjs (Ctrl+C arrête tout)
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const COMMANDES = {
  module_gateway: 'npm run start:dev',
  module_auth: 'npm run start:dev',
  module_stock: 'npm run start:dev',
  module_log: 'npm run start:dev',
  module_commande: 'npm run start:dev',
  module_notification: 'npm run start:dev',
  front_end: 'npm run dev',
};

for (const [dossier, commande] of Object.entries(COMMANDES)) {
  const processus = spawn(commande, {
    cwd: join(racine, dossier),
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, FORCE_COLOR: '1' },
  });
  const nom = dossier.replace('module_', '').padEnd(12);
  for (const flux of [processus.stdout, processus.stderr]) {
    createInterface({ input: flux }).on('line', (ligne) => console.log(`${nom} | ${ligne}`));
  }
  processus.on('exit', (code) => console.log(`${nom} | arrêté (code ${code})`));
}

// Ctrl+C est transmis par le terminal à tous les services ; on attend qu'ils s'arrêtent.
process.on('SIGINT', () => {});
