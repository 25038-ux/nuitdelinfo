# Notes de conception — Musée des Réussites de l'Humanité

## Intention

Le sujet demande un musée « ouvert à toutes et tous, pour transmettre,
inspirer et donner envie de construire l'avenir ». Trois choix directeurs :

1. **Le musée est un souvenir qui s'efface.** Le fil narratif du sujet (un
   voyage en 2046, des souvenirs qui s'évanouissent) devient le prologue du
   site : chaque salle est « un souvenir sauvé de l'oubli ».
2. **L'optimisme crédible.** La frise mélange des réussites réelles
   (Stardust 2006, LHC 2008, CRISPR 2012, Accord de Paris 2015, vaccins ARN
   2020, Webb 2021, ignition de fusion 2022) et des horizons plausibles
   (fusion commerciale 2032, coraux restaurés 2034, village lunaire 2036,
   villes éponges 2041). Le présent (2026, la Nuit de l'Info elle-même) est
   un jalon à part entière : « Vous êtes ici ».
3. **La technique sert l'émotion, pas l'inverse.** Un seul système de
   particules GPU se métamorphose par section ; le scroll n'est jamais
   confisqué (Lenis + scrub GSAP, pas de hijack) ; tout se dégrade
   proprement (reduced motion, mobile, absence de WebGL).

## Direction artistique

- **Palette** : abysses vert-nuit (`#04100c`), émeraude bioluminescente,
  cyan, or — croissance, nature et invention.
- **Typographie** : Fraunces (serif éditorial, italique pour l'émotion) +
  Space Grotesk (sans technique) ; chiffres romains pour les salles.
- **Matière** : grain de film, vignettage, verre dépoli (`backdrop-blur`),
  liserés lumineux — un musée la nuit, éclairé aux lucioles.

## Formations de particules (GLSL)

| Section      | Formation            | Couleurs          |
| ------------ | -------------------- | ----------------- |
| Hall         | Nébuleuse (galaxie)  | or / cyan         |
| Vestibule    | Tunnel du temps      | cyan / violet     |
| Frise        | Double hélice        | émeraude / cyan   |
| Salles       | Planète (fibonacci)  | violet / cyan     |
| Collections  | Tore                 | rose / or         |
| Épilogue     | Arbre en fleur       | lime / or         |

Le morphing est interpolé dans le vertex shader (`mix` entre attributs de
position, smoothstep), ancré sur les positions de scroll des sections —
pas sur la progression linéaire de la page — pour que chaque salle ait
toujours « sa » constellation.

## Accessibilité — détails

- Bascule « réduire les animations » persistée (`localStorage`), prioritaire
  sur la préférence OS dans les deux sens.
- En mode réduit : frise verticale native, particules figées (rendu à la
  demande), révélations instantanées.
- Visite guidée : `role="dialog"`, narration `aria-live`, pause automatique
  dès que l'utilisateur reprend la main (wheel/touch), sortie par Échap.

## Vérification

- `tsc -b && vite build` : OK · `eslint --max-warnings=0` : OK · `vitest` : 5/5.
- Captures Playwright (desktop 1440px, mobile 390px) de toutes les sections :
  aucune erreur console, contrastes vérifiés visuellement, frise épinglée
  fonctionnelle au wheel-scroll réel (Lenis actif).
