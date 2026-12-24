# Gestion de stock

Application web de gestion de stock en microservices : un frontend d'administration, une gateway et des services métier.

- **Kevin Voli** : frontend, authentification, gateway, stock, logs
- **AZEEZ RIDWAN** : une partie du frontend, contrôle d'accès, notifications, commandes

## Fonctionnalités

- Produits, catégories, entrepôts, rayons, rangements
- Mouvements de stock : chaque entrée ou sortie met le stock du produit à jour
- Commandes d'achat et de vente : une commande validée met le stock à jour une seule fois
- Alerte quand un produit atteint son seuil
- Utilisateurs, rôles et permissions par ressource (lire, ajouter, modifier, supprimer)
- Journal des actions et des appels entre services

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

**Si la base contient déjà des données, sauvegardez-la avant le premier démarrage** : les services mettent la structure des tables à jour eux-mêmes. Pour l'empêcher, ajoutez `DB_SYNC=false` dans les `.env`.

Ne mettez jamais un fichier `.env` ni une clé secrète dans Git.

## Ajouter un écran

Les listes, formulaires et fiches du frontend sont décrits dans `front_end/src/lib/ecrans.ts`. Pour un nouvel écran, ajoutez sa description dans `ECRANS` et son adresse dans `MENU`.

## Tests

Les tests passent par la gateway et écrivent dans la base : utilisez une base de **test**. Il faut Bash (Git Bash sous Windows).

```bash
for module in module_*; do (cd "$module" && npm run build); done
bash tests/demarrer.sh
```

GitHub lance ces tests et la compilation du frontend à chaque envoi sur `main` et sur chaque pull request.
