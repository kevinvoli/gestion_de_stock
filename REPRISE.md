# Reprendre le travail

État au 25 décembre 2026. Ce fichier sert à continuer dans un nouveau projet, avec une autre personne ou un autre assistant. À lire avec [README.md](README.md) (installation, usage) et [DECISIONS.md](DECISIONS.md) (choix faits et idées reportées).

## Où on en est

Rien n'est resté à moitié fait : tout le code est sur `main` et tous les tests passent. L'application n'est utilisée que sur un PC. Elle n'a jamais été mise en ligne.

| Étape | Commit |
| --- | --- |
| Failles fermées, services cassés réparés, commandes et notifications réécrites en NestJS | `ee2862c`, `ee8fdaa` |
| Données de départ, fichiers `.env` et tests automatiques | `54ed6bb` |
| Frontend relié à l'API : listes, formulaires, permissions | `5a42484` |
| Migrations, stock par rangement, exports, corbeille, Docker | `dd76618`, `28872cd` |
| Longues listes par lots, restauration depuis la corbeille, règles de décision | `6c1cda7` |
| Paiements, retours, livraisons, clients, campagnes et lives, indicateurs, première boutique | `7a9adcd`, `bef285b` |
| Boutique refaite d'après une maquette, promotions, meilleures ventes, favoris | `c1a5cde`, `28ebe4f` |

Branches gardées : `sauvegarde/travail-local-kevin` (ancien travail local, déjà fusionné) et `archive/modules-python` (premières versions Python). `master` n'est plus utilisée.

## La suite

À régler par la personne responsable :

1. Donner le nom du magasin, le numéro WhatsApp et les liens TikTok, Facebook et Instagram, à mettre dans `front_end/.env`. « Notre boutique », `FCFA` et l'indicatif `225` sont des valeurs provisoires.
2. Saisir les vrais produits : prix, photo, « Montrer ce produit aux clients ». La boutique est vide sans cela.
3. Décider de la mise en ligne et choisir l'hébergement.

À faire avant toute mise en ligne :

1. Limiter les essais de connexion.
2. Nom de domaine en HTTPS et réglage `trust proxy` de la gateway.
3. Sauvegarde automatique de la base.
4. Remplacer les mots de passe et clés de développement.

Reportées, avec leur condition de reprise dans `DECISIONS.md` : paiement en ligne, mot de passe oublié par email, retour partiel, liaison directe avec TikTok, lettre d'information, `module_config`.

Amélioration possible : les photos sont aujourd'hui des adresses `https://` à coller. Envoyer une photo depuis le PC ou le téléphone serait plus simple.

## Comment travailler sur ce projet

- Chaque idée passe par les règles de `DECISIONS.md`, puis y est notée.
- Restent toujours à la personne responsable : effacer de vraies données, dépenser, mettre en ligne, changer un mot de passe ou un secret, écrire à quelqu'un en son nom.
- Le dépôt est public : jamais de `.env`, de mot de passe ni de donnée de client. La maquette de la boutique et ses images n'y sont pas, car leurs droits sont inconnus.
- Sauvegarder la vraie base avant chaque mise à jour, et essayer les migrations sur une copie.

## Repères dans le code

- `src/casl`, `src/utils` et `src/database` sont copiés à l'identique dans chaque service. Après un changement, recopiez-le partout puis lancez `node scripts/verifier-copies.mjs`.
- Une nouvelle ressource s'ajoute dans `module_auth/src/seed.ts`, puis `npm run seed` crée ses permissions. Une page calculée, sans table, s'ajoute à `RESSOURCES_SANS_TABLE`.
- Les écrans de gestion sont décrits dans `front_end/src/lib/ecrans.ts`.
- La boutique est dans `front_end/src/app/boutique` et `front_end/src/components/boutique`. Son style est entièrement sous `.boutique`. Ses routes publiques sont dans la gateway et `module_commande/src/boutique`.
- La boutique ne montre que ce qui est vrai : pas d'avis, de garantie ni de délai que le magasin n'a pas décidés.

## Tests

- **API**, 25 scénarios : `bash tests/demarrer.sh`. GitHub les lance à chaque envoi, avec la compilation du frontend et Docker.
- **Navigateur**, à lancer à la main sur une base de test : 41 essais des écrans de gestion et 21 de la boutique et des ventes. Il faut Chrome, l'application démarrée et `npm run seed` déjà fait.

  ```bash
  cd tests/navigateur
  npm install
  npm run ventes    # d'abord, sur une base vide : crée un petit commerce d'exemple
  npm run gestion
  ```

  Les captures d'écran vont dans `tests/navigateur/captures`. `CHROME` permet de donner le chemin du navigateur.

## L'installation sur le PC

Mise à jour au commit `28ebe4f` avec les vraies données, sans aucune ligne perdue. Les pages de la boutique et de connexion répondent, mais leur aspect n'y a pas été contrôlé. La base contient un seul produit, sans prix de vente et non montré aux clients.

Pour relancer : démarrez MySQL dans XAMPP, puis `node scripts/demarrer.mjs`. Ce MySQL sert aussi à d'autres projets : ne l'arrêtez pas et ne changez pas ses réglages.

Ces éléments ne sont que sur le PC. Un projet qui part de GitHub ne les a pas :

- la base `gestion_stock` et les fichiers `.env` (le compte administrateur est dans `module_auth/.env`) ;
- `_sauvegarde_travail_local/` : sauvegardes de la base et anciens réglages, à garder. La plus récente est `gestion_stock_avant_boutique_20261224.sql`, prise avant l'ajout de la colonne `ancien_prix` ;
- `teste/` : la maquette de la boutique, à ne pas publier ;
- `frontEnd/` : ancien dossier non suivi par git, contenu non examiné. À vérifier avant toute suppression.

## Message pour démarrer le nouveau projet

> Continue le projet https://github.com/kevinvoli/gestion_de_stock, branche `main`. Lis d'abord REPRISE.md, puis README.md et DECISIONS.md, et reprends à « La suite ».
