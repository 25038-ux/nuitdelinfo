# Nuit de l’Info — Musée des Réussites

## Produit

Site React/Vite en français : entrée par des portes Three.js, travelling dans un
musée 3D, et site éditorial classique complet en mouvement réduit ou sans WebGL.
Conserver ce projet et ses deux parcours ; ne pas le remplacer par un autre
framework ou inventer un backend sans besoin explicite.

## Stack

- Vite 7, React 19, TypeScript strict, Tailwind CSS 3.
- Three.js, GSAP ScrollTrigger, Lenis, Lucide.
- Vitest + Testing Library, couverture V8, Playwright + axe-core.

## Commandes

- Développement : `npm run dev` → http://localhost:3000
- Contrôle complet : `npm run check`
- Navigateur : `npm run test:e2e` (démarre son serveur sur le port 5173)
- Dépendances : `npm audit --audit-level=high`
- Build seul : `npm run build`

## Conventions

- Contenu éditorial centralisé dans `src/data/museum.ts` lorsqu’il est partagé.
- Interface et documentation en français ; code lisible et typé.
- Préserver le clavier, le repli sans WebGL, `prefers-reduced-motion` et le choix
  explicite de l’utilisateur dans les deux parcours.
- Nettoyer écouteurs, timers, RAF, géométries, matériaux et renderer WebGL.
- Pour toute modification visuelle, examiner des captures desktop et mobile ;
  un test DOM vert ne suffit pas à valider une scène 3D.
- Ne pas prétendre que SonarCloud est vert sans analyse Sonar réelle.
- Ne pas ajouter d’exclusions de couverture pour améliorer artificiellement le
  score, ni de commits vides pour atteindre un quota.

## Fichiers sensibles

Ne pas versionner `.env*`, `SONAR_TOKEN`, journaux, `coverage/`, `shots/`,
`test-results/` ou `playwright-report/`. Ne pas modifier `docs/defi.md`.
Conserver `package-lock.json` synchronisé avec `package.json` via npm.

## Livraison

Exécuter les contrôles pertinents, documenter les résultats réels et les limites,
puis arrêter tout serveur de validation lancé manuellement. Le propriétaire du
dépôt gère l’inscription, les secrets SonarCloud et la protection de `main`.
