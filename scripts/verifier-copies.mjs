// Les modules gardent chacun une copie du même code technique : vérifie qu'elles restent identiques.
// Usage : node scripts/verifier-copies.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
// module_config, à l'état d'ébauche, n'est pas suivi
const modules = ['module_stock', 'module_auth', 'module_log', 'module_commande', 'module_notification', 'module_gateway'];
const DOSSIERS = ['src/casl', 'src/utils', 'src/database'];
// Contient le nom de la table de migrations, propre à chaque module
const DIFFERENTS = ['src/database/options.ts'];

const versions = new Map();
for (const module of modules) {
  for (const dossier of DOSSIERS.filter((d) => existsSync(join(racine, module, d)))) {
    for (const nom of readdirSync(join(racine, module, dossier), { recursive: true, withFileTypes: true })) {
      if (!nom.isFile()) continue;
      const chemin = join(nom.parentPath, nom.name);
      const cle = chemin.slice(join(racine, module).length + 1).replaceAll('\\', '/');
      const contenu = readFileSync(chemin, 'utf8').replaceAll('\r\n', '\n');
      versions.set(cle, [...(versions.get(cle) ?? []), { module, contenu }]);
    }
  }
}

let ecarts = 0;
for (const [cle, copies] of versions) {
  if (DIFFERENTS.includes(cle)) continue;
  const autres = copies.filter(({ contenu }) => contenu !== copies[0].contenu).map(({ module }) => module);
  if (autres.length === 0) continue;
  ecarts++;
  console.error(`${cle} : ${autres.join(', ')} diffère de ${copies[0].module}`);
}
if (ecarts > 0) process.exit(1);
console.log(`${versions.size} fichiers communs vérifiés, copies identiques`);
