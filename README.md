# Le Musée des Réussites de l’Humanité · 2006—2046

> Nuit de l’Info 2026 · Défi Toyota Production System
>
> Dépôt public : [25038-ux/nuitdelinfo](https://github.com/25038-ux/nuitdelinfo) · Branche : `main`

Un musée immersif consacré aux réussites humaines : le visiteur ouvre deux portes,
suit un chercheur dans trois ailes en 3D, puis découvre un épilogue tourné vers
l’action. Une version éditoriale complète reste disponible sans WebGL ou lorsque
les animations doivent être réduites.

## Parcours

- **Le seuil** — portes bleues en Three.js, ouverture au clic et alternative pour
  accéder directement au contenu.
- **La Grande Galerie** — travelling continu commandé par le défilement, chercheur
  animé, architecture et objets sur socles : LHC, ADN, vaccin, James-Webb, fusion,
  corail, Lune et ville éponge.
- **Trois temporalités** — Aile des Souvenirs, Rotonde du Présent et Aile des
  Horizons. Une visite automatique peut être mise en pause ; la molette, le toucher
  ou Échap rendent immédiatement la main.
- **Le site classique** — prologue, frise de 16 jalons, six salles thématiques,
  collections insolites, épilogue et visite guidée accessible.

Le contenu après 2026 est une **fiction prospective**, pas une annonce de faits
accomplis. Les réalisations antérieures sont racontées sous une forme éditoriale
synthétique.

## Accessibilité et résilience

- Préférence système `prefers-reduced-motion` et choix explicite persisté.
- Bascule immédiate vers le site classique en mouvement réduit.
- Repli complet vers le même site si la création du contexte WebGL échoue.
- Navigation clavier, lien d’évitement, contrastes, libellés accessibles et sortie
  de la visite par Échap.
- Libération des ressources WebGL et des boucles d’animation au démontage.
- Aucun compte, traceur, backend ou transmission de données personnelles.

## Stack et organisation

Vite 7 · React 19 · TypeScript strict · Tailwind CSS 3 · Three.js · GSAP
ScrollTrigger · Lenis · Vitest · Testing Library · Playwright · axe-core.

```text
src/
  components/Entrance.tsx          # portes et entrée accessible
  components/MuseumExperience.tsx  # interface et travelling 3D
  components/GuidedTour.tsx        # visite du site classique
  three/doorScene.ts               # portes, chercheur et utilitaires 3D
  three/museumScene.ts             # galerie, objets, lumière et caméra
  data/museum.ts                   # contenu éditorial français
  lib/motion.ts                    # préférence de mouvement
  lib/scroll.ts                    # défilement du site classique
  App.tsx                          # choix du parcours et repli
```

L’application est **uniquement front-end** : elle ne contacte aucune API métier et
n’a pas de base de données. Le diagramme réel se trouve dans
[`docs/diagrams/architecture.mmd`](docs/diagrams/architecture.mmd).

## Développement

Node.js 22 est recommandé (CI sur Node 22).

```bash
npm ci
npm run dev              # http://localhost:3000
npm run check            # lint + tests/couverture + build
npm run test:e2e         # Chromium : parcours, responsive, WCAG
npm audit --audit-level=high
```

`npm run dev -- --host 0.0.0.0 --port 7100` permet de choisir explicitement le
port de prévisualisation. Les captures locales sont produites avec le serveur de
test actif sur `127.0.0.1:5173` :

```bash
node scripts/shot3d.mjs
node scripts/shot.mjs
node scripts/shot-mobile.mjs
```

Les dossiers `coverage/`, `shots/` et `test-results/` sont ignorés par Git.

## Preuves de qualité

Mesures locales obtenues sur `6f9d7ce`, le 3 décembre 2026 :

- **49 tests Vitest**, 11 fichiers, tous réussis ;
- couverture V8 de tout `src/**/*.{ts,tsx}` : **97,48 % lignes**, **96,54 %
  statements**, **90,16 % branches**, **90,44 % fonctions** ;
- **7 parcours Playwright Chromium** réussis, dont entrée, visite, clavier,
  mobile, absence de WebGL et audit WCAG automatisé ;
- lint, compilation et build de production réussis.

La CI installe les dépendances verrouillées, rejoue ces contrôles et publie
`coverage/lcov.info` comme artefact. Ces mesures locales **ne valent pas résultat
SonarCloud** : le Quality Gate Sonar, l’inscription et la protection de `main`
sont suivis séparément dans [`docs/report.md`](docs/report.md).

## Défi Toyota : éléments encore externes

L’appel officiel de trois lignes exige l’identité générée à l’inscription. Il ne
faut pas inventer cette valeur, le nom d’équipe, l’organisation SonarCloud ou le
secret `SONAR_TOKEN`. Le propriétaire du dépôt doit créer le secret et configurer
la règle de protection ; le projet doit ensuite être réellement scanné et figurer
sur le leaderboard.

- [Rapport et limites](docs/report.md)
- [Notes de conception](docs/musee.md)
- [Support de présentation](docs/deck.md)
