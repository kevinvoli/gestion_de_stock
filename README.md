# Gestion de stock

Application web de gestion de stock en microservices : un frontend d'administration, une gateway et des services métier.

- **Kevin Voli** : frontend, authentification, gateway, stock, logs
- **AZEEZ RIDWAN** : une partie du frontend, contrôle d'accès, notifications, commandes

## Fonctionnalités

- Produits, catégories, entrepôts, rayons, rangements
- Mouvements de stock : chaque entrée ou sortie met le stock du produit à jour
- Stock par rangement, avec transfert d'un rangement à l'autre. Une vente prend d'abord le stock non rangé, puis les rangements
- Export de toutes les listes en CSV et PDF
- Commandes d'achat et de vente : une commande validée met le stock à jour une seule fois
- Alerte quand un produit atteint son seuil
- Utilisateurs, rôles et permissions par ressource (lire, ajouter, modifier, supprimer)
- Journal des actions et des appels entre services
- Corbeille : une copie de chaque élément supprimé, avec restauration (sauf comptes, rôles, permissions et ressources)

## Les modules

| Dossier | Rôle | Port |
| --- | --- | --- |
| `front_end` | Interface (Next.js) | 3000 |
| `module_gateway` | Seule porte d'entrée de l'API (HTTP) | 3003 |
| `module_stock` | Produits, emplacements, mouvements | 3001 |
| `module_log` | Journal et corbeille | 3004 |
| `module_commande` | Clients, fournisseurs, commandes | 3005 |
| `module_notification` | Notifications | 3006 |
| `module_auth` | Connexion, utilisateurs, rôles, permissions | 3013 |
| `module_config` | Paramètres (en cours de développement) | 3017 |

Les services sont en NestJS, TypeORM et MySQL. Ils parlent à la gateway en TCP et n'acceptent que les appels qui portent la clé `SERVICE_API_KEY`.

Les premières versions Python des commandes, des notifications et du contrôle d'accès sont gardées dans la branche `archive/modules-python`.

## Installation

Il faut Node.js 20 ou plus récent, et MySQL démarré.

```bash
git clone https://github.com/kevinvoli/gestion_de_stock.git
cd gestion_de_stock
```

1. Créer la base dans MySQL :

   ```sql
   CREATE DATABASE gestion_stock;
   ```

2. Installer les dépendances et créer les fichiers `.env` :

   ```bash
   node scripts/installer.mjs
   node scripts/init-env.mjs
   ```

   `init-env.mjs` génère les clés secrètes et ne change jamais une valeur déjà présente. Mettez ensuite votre mot de passe MySQL dans `MYSQL_PASSWORD`, dans le `.env` de chaque module.

3. Créer les permissions et le compte administrateur :

   ```bash
   cd module_auth
   npm run seed
   cd ..
   ```

   L'email et le mot de passe du compte sont dans `module_auth/.env` (`ADMIN_EMAIL` et `ADMIN_PASSWORD`).

4. Tout démarrer :

   ```bash
   node scripts/demarrer.mjs
   ```

   Ouvrez ensuite http://localhost:3000. On peut aussi démarrer chaque module à part avec `npm run start:dev` ; l'ordre n'a pas d'importance.

### Avec Docker

Sans installer Node.js ni MySQL sur la machine pour les services (Node.js sert seulement à créer les `.env`) :

```bash
node scripts/init-env.mjs
docker compose up --build
```

L'application est sur http://localhost:3000, avec le même compte administrateur. Docker utilise sa propre base MySQL, séparée de celle de votre machine.

Ne mettez jamais un fichier `.env` ni une clé secrète dans Git.

## Base de données

Chaque module applique ses migrations (`src/migrations`) à son démarrage. TypeORM ne modifie plus les tables tout seul.

Après avoir changé une entité, générez la migration, relisez-la, puis ajoutez-la au commit :

```bash
cd module_stock
npm run migration:generate -- src/migrations/NomDuChangement
```

Avec XAMPP ou MariaDB, ajoutez d'abord `DB_TYPE=mariadb` dans le `.env` du module, sinon TypeORM génère des changements inutiles.

**Sauvegardez toujours une base qui contient de vraies données avant une mise à jour.** Pour une base créée avant le 24 décembre 2026 et jamais ouverte avec la nouvelle version, démarrez une seule fois avec `DB_SYNC=true`, puis retirez ce réglage.

Les choix techniques et la façon dont ils ont été éprouvés sont dans [DECISIONS.md](DECISIONS.md).

## Ajouter un écran

Les listes, formulaires et fiches du frontend sont décrits dans `front_end/src/lib/ecrans.ts`. Pour un nouvel écran, ajoutez sa description dans `ECRANS` et son adresse dans `MENU`.

## Tests

Les tests passent par la gateway et écrivent dans la base : utilisez une base de **test**. Il faut Bash (Git Bash sous Windows).

```bash
for module in module_*; do (cd "$module" && npm run build); done
bash tests/demarrer.sh
```

GitHub lance ces tests et la compilation du frontend à chaque envoi sur `main` et sur chaque pull request.
