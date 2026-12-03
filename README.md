# Le Musée des Réussites de l'Humanité · 2006—2046

> Défi national — Nuit de l'Info 2026 (20ᵉ édition)
> Branche : `defi/musee-reussites-2046`

En saisissant n'importe quoi dans le prompt d'une obscure IA, vous avez été
projeté·e vingt ans dans le futur. Ce musée consigne — avant qu'ils ne
s'effacent — vos souvenirs des inventions, découvertes et aventures humaines
qui ont mené l'Humanité de 2006 à 2046.

## L'expérience

- **Hall d'entrée** — une nébuleuse de particules qui réagit au curseur.
- **Le vestibule du temps** — le prologue du voyage, en quatre fragments.
- **La Frise des Quarante Ans** — 16 jalons (2006 → 2046) en défilement
  horizontal épinglé, avec lecture de l'année en direct.
- **Six salles thématiques** — Énergies Infinies, Vivant Régénéré, Horizons,
  Intelligences, Solidarités, Hasards Heureux — chacune avec sa couleur, sa
  citation et ses pièces exposées.
- **Les collections insolites** — échecs fertiles, concours Lépine, gestes
  anonymes : les réussites sans prix Nobel.
- **Visite guidée** — un parcours commenté qui pilote le défilement
  (pause à la moindre interaction, Échap pour quitter, narration aria-live).
- **Épilogue** — « L'avenir ne se visite pas. Il se construit. »

Le fond WebGL est un unique nuage de particules GPU qui **se métamorphose**
selon la section visible : nébuleuse → tunnel du temps → double hélice →
planète → tore → arbre en fleur.

## Accessibilité (« ouvert à toutes et tous »)

- Respect de `prefers-reduced-motion` + bouton de bascule dans l'en-tête :
  fond figé, frise verticale statique, défilement natif.
- Navigation clavier complète, lien d'évitement, contrastes élevés,
  `aria-live` pour la visite guidée, Échap pour fermer.
- Particules réduites sur mobile, DPR plafonné, mise en page responsive.

## Stack

Vite 7 · React 19 · TypeScript strict · Tailwind CSS 3 · Three.js (shaders
GLSL maison) · GSAP ScrollTrigger · Lenis · lucide-react

## Commandes

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # tsc + vite build
npm run lint       # eslint --max-warnings=0
npm run test       # vitest (intégrité du contenu du musée)
```

Revue visuelle (Playwright, captures dans `shots/`, non versionnées) :

```bash
npm run dev &                          # puis, dans un autre shell :
node scripts/shot.mjs                  # parcours desktop complet
node scripts/shot-mobile.mjs           # spot-check mobile 390px
```

## Structure

```
src/
  data/museum.ts            # tout le contenu éditorial (FR)
  three/particleScene.ts    # nuage de particules morphing (6 formations GLSL)
  lib/motion.ts             # préférence de mouvement (OS + override utilisateur)
  lib/scroll.ts             # Lenis + GSAP, navigation par ancres
  components/               # Hero, Prologue, TimelineSection (pin GSAP),
                            # RoomsSection, CuriositiesSection, Epilogue,
                            # GuidedTour, SiteHeader, ParticleBackground…
```

Le contenu (jalons, salles, collections, visite) se modifie dans un seul
fichier : `src/data/museum.ts`.
