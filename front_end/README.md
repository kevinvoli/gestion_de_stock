# Frontend

Interface d'administration en Next.js, avec la mise en page AdminLTE. L'installation est décrite dans le [README principal](../README.md).

- `src/lib/ecrans.ts` : description de chaque écran (colonnes, champs, actions) et du menu
- `src/components/crud/` : liste, formulaire et fiche communs à tous les écrans
- `src/lib/api.ts` et `src/hooks/useApi.ts` : appels à la gateway
- `src/auth.ts` et `src/middleware.ts` : connexion et protection des pages
- `modeles-adminlte/` : exemples du modèle, hors de l'application
