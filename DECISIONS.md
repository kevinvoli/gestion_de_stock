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
| Limiter les essais de connexion | Aucune limite aujourd'hui, mais l'application n'est accessible que sur le PC. Une limite par email permettrait de bloquer le compte d'un autre | **Reportée**, mais obligatoire avant la mise en ligne |
