# Notes de conception — Musée des Réussites de l’Humanité

## Intention

Le sujet demande un musée « ouvert à toutes et tous, pour transmettre, inspirer et
donner envie de construire l’avenir ». Trois choix directeurs :

1. **Le musée est un lieu traversé.** Les portes donnent sur une galerie continue ;
   un chercheur avance devant le visiteur plutôt que de laisser un simple décor
   défiler derrière du texte.
2. **Le présent est un point de bascule.** La Rotonde 2026 sépare les réussites
   acquises des futurs imaginés. Ces derniers restent de la fiction prospective,
   sans les présenter comme des prédictions certaines.
3. **La technique sert la lecture.** Le scroll reste natif ; la visite automatique
   s’interrompt dès une reprise de contrôle ; le site classique conserve tout le
   contenu lorsque le mouvement ou WebGL posent problème.

## Direction artistique

- **Palette** : bleu encre et bleu franc pour les portes et la structure, plâtre
  clair pour la galerie, braise cuivrée pour le présent et l’appel à construire.
- **Typographies** : Space Grotesk pour l’interface et Instrument Serif pour les
  accents éditoriaux.
- **Architecture** : hauts murs, pilastres, verrières, portails et rotonde ; une
  seule lumière hémisphérique, un soleil directionnel et un accent chaud final.
- **Objets** : LHC, ADN, fiole, miroirs de Webb, anneau de fusion, corail, Lune et
  ville végétalisée sur socles.
- **Mouvement** : rail Catmull-Rom interpolé par le scroll, chercheur animé,
  poussière d’encre discrète et légère réponse au pointeur.

La scène est une composition Three.js intégrée au site, pas un modèle Blender ou
un projet Edit3D. Aucune génération Figma ou asset externe n’est revendiquée.

## Deux expériences, un même musée

| Parcours | Contenu | Condition |
| --- | --- | --- |
| Immersif | Portes, trois ailes, vitrines, chercheur, travelling | Par défaut si WebGL fonctionne |
| Classique | Prologue, 16 jalons, six salles, collections, épilogue | Mouvement réduit ou échec WebGL |

## Accessibilité

- Bascule « réduire les animations » persistée localement, synchronisée avec la
  préférence système dans les deux sens.
- Révélations instantanées et défilement naturel en mouvement réduit.
- Lien d’évitement, libellés des boutons, focus visible et sortie par Échap.
- La visite automatique est stoppable par bouton, molette, toucher ou clavier.
- L’échec du contexte WebGL ne laisse pas une page vide : le site classique monte.

## Vérification et limites

Les preuves chiffrées et leur périmètre sont consignés dans `report.md`. Les tests
vérifient notamment les comportements de repli et d’interaction ; ils ne prouvent
pas à eux seuls la composition visuelle, la fluidité sur tous les appareils ou le
résultat d’un scan SonarCloud.
