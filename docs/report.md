# Musée des Réussites de l’Humanité — rapport de réalisation

**Dépôt :** [25038-ux/nuitdelinfo](https://github.com/25038-ux/nuitdelinfo) · **Branche :** `main`

**Défi :** usine logicielle façon Toyota Production System · Nuit de l’Info 2026

## 1. Le problème

Comment transmettre quarante ans de réussites humaines sans transformer le sujet
en simple frise chronologique ? Le visiteur doit pouvoir ressentir une progression,
comprendre les objets exposés et garder le contrôle de sa visite, quel que soit son
appareil ou son rapport au mouvement.

## 2. Notre réponse

Le musée propose deux lectures du même contenu :

1. une entrée par des portes 3D et un travelling derrière un chercheur, rythmé par
   le défilement natif, dans trois ailes et huit vitrines principales ;
2. un site éditorial complet avec prologue, frise de 16 jalons, six salles,
   collections insolites et visite guidée.

Le second parcours n’est pas une version dégradée vide : il prend le relais en cas
de mouvement réduit ou d’indisponibilité de WebGL. Le futur est explicitement
présenté comme une fiction prospective.

## 3. Architecture réelle

Le projet est un site statique React/Vite, sans API, compte utilisateur ni base de
données. Les données éditoriales sont des modules TypeScript livrés avec le site.

- `App.tsx` choisit l’entrée, le musée 3D ou le site classique.
- `MuseumExperience.tsx` porte l’interface accessible ; `museumScene.ts` construit
  la géométrie, la lumière et le rail de caméra.
- `doorScene.ts` partage le chercheur et les primitives 3D avec la galerie.
- `lib/motion.ts` synchronise la préférence système et le choix utilisateur.
- Les rapports de couverture sont calculés par Vitest/V8 ; Playwright pilote le
  navigateur et axe-core réalise un audit automatisé ciblé.

Le diagramme source est [`diagrams/architecture.mmd`](diagrams/architecture.mmd).

## 4. Réponse aux critères du défi

| Attente | Preuve disponible | État |
| --- | --- | --- |
| Dépôt GitHub public actif | `25038-ux/nuitdelinfo`, historique réel sur `main` | Réalisé |
| Au moins 20 commits | Historique Git à vérifier sur le dépôt publié | En progression |
| Tests et couverture LCOV | 49 tests Vitest ; `coverage/lcov.info` ; artefact CI | Réalisé localement |
| Parcours utilisateur | 7 tests Playwright Chromium, CI incluse | Réalisé localement |
| Audit de dépendances | `npm audit --audit-level=high` dans la CI | À revalider à chaque livraison |
| Appel Toyota strict de 3 lignes | Template et empreinte d’inscription requis | **Bloqué : identité absente** |
| Quality Gate SonarCloud vert | Aucun scan Sonar réel à ce stade | **Non vérifié** |
| Token d’équipe dans `SONAR_TOKEN` | Secret propriétaire nécessaire | **Non vérifié** |
| Protection de `main` | Règle GitHub + statut Sonar requis | **Non vérifié** |
| Inscription et leaderboard | Dépôt non observé dans le dernier JSON consulté | **Non réalisé** |

Les pourcentages Vitest ne sont pas attribués à SonarCloud. Aucun échec CI n’est
provoqué volontairement et aucun commit vide n’est ajouté pour simuler le Kaizen.

## 5. Accessibilité et qualité

Mesures locales sur `6f9d7ce`, le 3 décembre 2026 :

| Contrôle | Résultat |
| --- | --- |
| Vitest | 49/49 tests, 11 fichiers |
| Lignes / statements | 97,48 % / 96,54 % |
| Branches / fonctions | 90,16 % / 90,44 % |
| Playwright Chromium | 7/7 parcours |
| ESLint, TypeScript, build | Réussis |

Les scénarios couvrent le contenu, la visite classique, les portes, la scène,
l’absence de WebGL, le clavier, le mobile et un audit WCAG automatisé. Un audit
automatisé ne remplace pas une revue manuelle complète avec technologies
d’assistance. La revue visuelle 3D desktop/mobile reste une étape de livraison.

## 6. Limites et suite

- Pas de backend, de persistance distante ou de collection de données : inutile
  pour cette expérience, et non revendiqué.
- Les scènes sont des compositions Three.js dans le projet React existant, pas des
  fichiers Blender éditables ou un projet Edit3D.
- Le chargement du moteur 3D mérite une surveillance du poids et des performances
  sur appareils modestes ; un succès fonctionnel ne garantit pas 60 fps partout.
- Il reste à connecter officiellement SonarCloud, appliquer le template Toyota,
  protéger `main`, inscrire l’équipe et constater le score public.
- La qualité mesurable ne permet pas de garantir un rang ou une victoire.
