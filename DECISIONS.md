# Décisions

Chaque idée ou recommandation passe par les mêmes règles avant d'être appliquée. Ce fichier garde le résultat, y compris pour les idées écartées.

## Les règles

1. **Le problème est prouvé.** On le reproduit ou on le mesure. Une idée qui ne répond à aucun problème constaté est écartée.
2. **La solution est la plus simple qui suffit.** On la compare à au moins une autre, dont « ne rien faire ».
3. **La réussite est définie avant l'essai**, par un résultat qu'on peut vérifier.
4. **Les données sont protégées.** Un changement de la base est essayé sur une copie, après une sauvegarde, et peut être annulé.
5. **Rien d'autre ne casse.** Un test couvre le changement, et tous les tests passent sur GitHub.

Résultat : **adoptée**, **écartée** ou **reportée** (avec ce qui la ferait reprendre).

Quelques décisions restent toujours à la personne responsable du projet, même si l'idée passe les règles : effacer de vraies données, dépenser de l'argent, mettre l'application en ligne, changer un mot de passe ou un secret, et écrire à quelqu'un en son nom.

## 24 décembre 2026

Mesures faites sur une base d'essai avec 5 000 produits, 50 000 mouvements, 10 000 commandes et 20 000 notifications.

| Idée | Épreuve | Résultat |
| --- | --- | --- |
| Lire les longues listes par lots | Avec 50 000 mouvements, la page échouait (erreur 503). But : moins d'une seconde et toutes les lignes accessibles. Après : 0,09 s | **Adoptée** pour les mouvements, commandes, détails, notifications, journal et corbeille |
| Paginer aussi les produits, clients, etc. | 5 000 produits se chargent en 0,14 s | **Reportée** : à reprendre si une de ces listes dépasse environ 20 000 lignes |
| Restaurer depuis la corbeille | Une suppression était définitive. But : retrouver l'élément, sans contourner les droits ni fausser le stock | **Adoptée**, sauf pour les comptes, rôles, permissions et ressources, que leur copie ne suffit pas à recréer |
| Refuser de supprimer un entrepôt ou un rayon non vide | La base effaçait les rayons et rangements contenus, sans copie dans la corbeille | **Adoptée** : la suppression est refusée |
| Mettre le code commun dans un paquet partagé | Une vérification des copies a trouvé un seul fichier différent entre les six services. Un paquet compliquerait la compilation et Docker | **Écartée** au profit d'un contrôle automatique : `scripts/verifier-copies.mjs` |
| Terminer `module_config` | Aucun écran ni service ne l'utilise | **Reportée** : à reprendre quand on saura quels réglages il doit gérer |
| Mot de passe oublié par email | Un administrateur peut déjà changer un mot de passe. Il faut un compte d'envoi d'emails | **Reportée** jusqu'à la mise en ligne |
| Limiter les essais de connexion | Aucune limite aujourd'hui, mais l'application n'est accessible que sur le PC (vérifié et corrigé, voir plus bas). Une limite par email permettrait de bloquer le compte d'un autre | **Reportée**, mais obligatoire avant la mise en ligne |

### Ventes, livraisons, clients et boutique

| Idée | Épreuve | Résultat |
| --- | --- | --- |
| N'écouter que sur la machine | Le frontend et la gateway acceptaient les connexions du Wi-Fi, contrairement à ce qui est écrit plus haut. But : seul le PC peut les ouvrir | **Adoptée**. `HOTE_ECOUTE` permet de changer, Docker l'utilise |
| Paiements partiels et reste à payer | Une vente n'avait ni paiement ni solde. But : deux paiements envoyés en même temps ne dépassent jamais le total | **Adoptée** |
| Retour de marchandise | Une vente validée ne pouvait plus être corrigée, alors qu'un colis refusé revient. But : le stock est remis une seule fois et la vente sort du chiffre d'affaires | **Adoptée** pour la commande entière. Retour partiel **reporté** : à reprendre si le cas se présente |
| Livraisons avec historique | But : une vente non validée ne peut pas partir, chaque étape est gardée et visible par le client | **Adoptée** |
| Faire sortir le stock à la livraison plutôt qu'à la validation | Entre les deux, le même article pourrait être vendu deux fois | **Écartée** |
| Marge calculée avec le prix d'achat du jour de la vente | But : changer un prix d'achat ne modifie pas les marges passées. Une vente sans prix d'achat connu est signalée, pas comptée à 100 % de marge | **Adoptée** |
| Une permission propre aux indicateurs | Ils montrent les marges : lire les commandes ne doit pas suffire | **Adoptée** |
| Boutique dans la même application | Un second site doublerait l'installation et la maintenance. But : aucun compte, aucun prix ni donnée privée modifiable ou visible par le client, commandes répétées bloquées | **Adoptée**, non mise en ligne |
| Reconnaître un client du site par son téléphone | But : pas de doublon, et une personne qui saisit le numéro d'un autre ne voit ni ne change sa fiche | **Adoptée** |
| Charger les commandes avec leurs paiements et livraisons | 1 000 commandes : 1,5 s avec des requêtes séparées, 0,1 s en une seule | **Adoptée** en une seule requête |
| Paiement en ligne (mobile money, carte) | Il faut un contrat avec un prestataire et l'application en ligne | **Reportée** jusqu'à la mise en ligne |
| Récupérer les vues et ventes directement dans TikTok | Il faut un compte professionnel et une autorisation de TikTok. La saisie du nombre de vues suffit aux calculs | **Reportée** |
| Envoyer des messages automatiques aux clients | Écrire en votre nom reste votre décision. Le message WhatsApp est préparé, vous l'envoyez | **Écartée** |

### Boutique refaite d'après la maquette

| Idée | Épreuve | Résultat |
| --- | --- | --- |
| Reprendre les couleurs, la mise en page et les étapes de la maquette | But : mêmes pages (accueil, liste, fiche, panier, commande, confirmation), utilisables de 390 à 1 280 px de large, sans rien changer aux écrans de gestion | **Adoptée** |
| Prix barré et page des promotions | La maquette en montre, mais aucun ancien prix n'existait. But : un ancien prix plus bas que le prix actuel ne crée pas de fausse promotion | **Adoptée** |
| Produits tendance | But : un classement tiré des ventes validées, sans donner les quantités aux clients | **Adoptée** |
| Notes, avis, nombre de « j'aime », garantie, retours sous 30 jours, livraison gratuite | Rien dans la base ne les justifie : ce serait mentir aux clients | **Écartée** tant que le magasin ne les propose pas vraiment |
| Lettre d'information et paiement par carte | Il faut un service d'envoi et un prestataire de paiement | **Reportée** jusqu'à la mise en ligne |
| Images de la maquette | Origine et droits inconnus, et le dépôt est public | **Écartée** : la boutique montre les photos des produits |

## 25 décembre 2026 : plusieurs boutiques et téléphone

| Idée | Épreuve | Résultat |
| --- | --- | --- |
| Une base par boutique | Séparation la plus forte, mais ouvrir une boutique demanderait de créer une base, ce que la personne responsable ne veut pas | **Écartée** |
| Une seule base, chaque ligne avec sa boutique | Le risque est d'oublier un filtre. But : le filtre est ajouté à un seul endroit, une requête sans boutique est refusée, et une boutique ne peut ni lire, ni modifier, ni lier, ni restaurer un élément d'une autre. Essai de la migration sur une copie : contenu des 25 tables identique avant et après | **Adoptée** |
| Inscription libre | N'importe qui pourrait créer une boutique. But : rien ne s'ouvre sans l'accord de la boutique principale | **Écartée**. Sur invitation ou sur demande acceptée |
| Page « Créer un compte » | Un compte créé ainsi n'avait aucun rôle, et on ne saurait pas dans quelle boutique le mettre | **Retirée** : les comptes se créent dans Utilisateurs |
| Code à 8 chiffres envoyé par WhatsApp | But : utilisable sans email, une seule fois, 7 jours, essais limités | **Adoptée** |
| Limiter les essais de connexion | But : 15 essais par compte en 10 minutes, puis attente | **Adoptée** (était reportée) |
| Application Android du Play Store ou fichier APK | Demande un compte payant ou d'autoriser les sources inconnues, et une seconde version à maintenir | **Écartée** au profit du site installable, qui montre les mêmes écrans |
| Écrans du téléphone | But : tous les écrans tiennent dans 393 px, gros boutons, peu de champs obligatoires. Un produit demande un nom, le reste est facultatif | **Adoptée** |
| Annuler et supprimer cachés dans les listes du téléphone | Ces boutons étaient sous le pouce, à côté de « Modifier » | **Adoptée** : ils restent dans la fiche |
| Envoyer les photos depuis le téléphone | Il fallait coller une adresse. But : photo réduite avant l'envoi, type vérifié sur le contenu | **Adoptée** |
| Le navigateur ne parle qu'au frontend | Avec un téléphone, `localhost:3003` ne désigne pas le serveur. But : une seule adresse à publier et routes internes inaccessibles | **Adoptée** |
| Travailler sans réseau | Un stock périmé ferait vendre deux fois le même article | **Écartée** : une page dit clairement qu'il n'y a pas de réseau |
| Notifications qui sonnent sur le téléphone | Il faut l'application en ligne | **Reportée** jusqu'à la mise en ligne |
| Numéros de commande propres à chaque boutique | La numérotation est commune : la première commande d'une boutique peut être la n° 36. Sans effet sur les calculs, mais une boutique peut deviner l'activité totale | **Reportée** : à reprendre si cela gêne |
