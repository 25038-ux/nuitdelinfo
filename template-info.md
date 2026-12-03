# Projet — Musée des Réussites de l’Humanité

Application front-end initialisée avec Vite, React, TypeScript et Tailwind CSS,
puis adaptée à la Nuit de l’Info 2026.

- Node.js 22 recommandé, npm avec verrouillage `package-lock.json`.
- Point d’entrée : `src/main.tsx` puis `src/App.tsx`.
- Styles globaux : `src/index.css` et `tailwind.config.js`.
- Parcours principal : `src/components/Entrance.tsx` et
  `src/components/MuseumExperience.tsx`.
- Parcours classique : composants éditoriaux de `src/components/`.
- Tests : `*.test.ts(x)` dans `src/` et scénarios Chromium dans `e2e/`.
- Documentation actuelle : `README.md` et `docs/report.md`.

Les primitives shadcn peuvent être configurées par `components.json`, mais aucune
API ou base de données n’est fournie par ce projet.
