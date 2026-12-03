---
marp: true
theme: default
paginate: true
---

# Le Musée des Réussites de l’Humanité

## 2006—2046 · Nuit de l’Info 2026

Un musée à traverser, pas une frise à survoler.

---

## Le choix

**Faire ressentir le temps.**

Le visiteur ouvre les portes, suit un chercheur et traverse trois espaces :
Souvenirs, Présent, Horizons.

Huit objets racontent les sciences, le vivant, l’énergie et notre capacité à
construire ensemble.

---

## La démo

1. Ouvrir les portes bleues.
2. Faire défiler : le chercheur avance, la caméra suit son travelling.
3. Lancer ou interrompre la visite guidée.
4. Basculer vers le site classique : frise, six salles et collections insolites.

Le mouvement réduit ou l’absence de WebGL conserve **tout le contenu**.

---

## Une architecture sans détour

React + TypeScript + Three.js, livrés comme site statique Vite.

- Interface et état : React.
- Galerie et travelling : Three.js + ScrollTrigger.
- Contenu éditorial : modules TypeScript.
- Qualité : Vitest/V8, Testing Library, Playwright et axe-core.
- Aucune API, aucune base de données, aucune collecte.

Diagramme source : `docs/diagrams/architecture.mmd`.

---

## La qualité à la sortie de la ligne

Mesures locales sur `6f9d7ce` :

- **49/49 tests** Vitest ;
- **97,48 % de lignes** couvertes ;
- **7/7 parcours Chromium**, dont WCAG et mobile ;
- lint, compilation et build réussis ;
- couverture LCOV archivée par la CI.

Les évolutions sont des commits réels et vérifiables, pas des commits de remplissage.

---

## Ce qui reste à prouver

- Inscription et empreinte d’identité officielle.
- Appel Toyota de trois lignes strictement conforme.
- Token d’équipe dans le secret `SONAR_TOKEN`.
- Quality Gate SonarCloud vert et protection de `main`.
- Présence effective au leaderboard.

**Vitest vert ne signifie pas Sonar vert. Un score ne se décrète pas.**

---

# L’avenir ne se visite pas. Il se construit.

[Dépôt public](https://github.com/25038-ux/nuitdelinfo)
