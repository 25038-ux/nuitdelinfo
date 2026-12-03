/**
 * Le Musée des Réussites de l'Humanité — contenu éditorial.
 * Tout le texte du musée vit ici : frise, salles, collections insolites, visite guidée.
 */

export type Era = 'souvenirs' | 'present' | 'avenir';

export interface Milestone {
  year: number;
  era: Era;
  title: string;
  tag: string;
  text: string;
}

export interface Exhibit {
  name: string;
  text: string;
}

export interface Room {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  icon: string;
  hue: string;
  quote: string;
  exhibits: Exhibit[];
}

export interface Curiosity {
  icon: string;
  title: string;
  text: string;
}

export interface TourStop {
  target: string;
  title: string;
  text: string;
  dwellMs: number;
}

export const MUSEUM_NAME = 'Musée des Réussites de l’Humanité';
export const MUSEUM_SPAN = '2006 — 2046';

export const PROLOGUE_LINES = [
  'En saisissant n’importe quoi dans le prompt d’une obscure IA, vous avez été projeté·e vingt ans dans le futur.',
  'Là-bas, malgré des épreuves parfois terribles, l’Humanité a trouvé un moyen de vivre et de grandir — intelligemment.',
  'Vos souvenirs de 2046 s’effacent déjà. Alors nous les avons consignés ici, salle par salle, avant qu’ils ne s’envolent.',
  'Bienvenue au musée de tout ce que nous pouvons encore accomplir.',
];

export interface Wing {
  era: Era;
  index: string;
  name: string;
  span: string;
  note: string;
  wall: string;
  floor: string;
  plaque: string;
}

/** The three physical wings of the Grande Galerie. */
export const WINGS: Wing[] = [
  {
    era: 'souvenirs',
    index: 'I',
    name: 'Aile des Souvenirs',
    span: '2006 — 2025',
    note: 'Les réussites déjà acquises, accrochées comme des toiles de maîtres.',
    wall: '#ece1cc',
    floor: '#b99a6e',
    plaque: '#7a6444',
  },
  {
    era: 'present',
    index: 'II',
    name: 'Rotonde du Présent',
    span: '2026',
    note: 'Le centre du musée. Vous êtes ici — tout bascule dans cette rotonde.',
    wall: '#f3ecdc',
    floor: '#c4a87a',
    plaque: '#8a6a34',
  },
  {
    era: 'avenir',
    index: 'III',
    name: 'Aile des Horizons',
    span: '2026 — 2046',
    note: 'Les salles claires du futur, éclairées par les verrières de 2046.',
    wall: '#e9eddd',
    floor: '#a8b294',
    plaque: '#4a6844',
  },
];

export const MILESTONES: Milestone[] = [
  {
    year: 2006,
    era: 'souvenirs',
    title: 'La poussière d’une comète',
    tag: 'Exploration',
    text: 'La sonde Stardust ramène sur Terre des grains de la comète Wild 2 : pour la première fois, l’Humanité touche la matière première du système solaire.',
  },
  {
    year: 2008,
    era: 'souvenirs',
    title: 'Le plus grand microscope du monde',
    tag: 'Science',
    text: 'Le LHC entre en service sous la frontière franco-suisse. Des milliers de scientifiques de 100 nationalités chassent ensemble le boson de Higgs.',
  },
  {
    year: 2012,
    era: 'souvenirs',
    title: 'Les ciseaux du vivant',
    tag: 'Biologie',
    text: 'Emmanuelle Charpentier et Jennifer Doudna publient CRISPR-Cas9. Modifier l’ADN devient aussi simple qu’éditer un texte — et tout aussi vertigineux.',
  },
  {
    year: 2015,
    era: 'souvenirs',
    title: 'L’Accord de Paris',
    tag: 'Climat',
    text: '196 nations signent d’une seule voix la feuille de route climatique de la planète. La preuve que le monde peut encore décider ensemble.',
  },
  {
    year: 2020,
    era: 'souvenirs',
    title: 'Un vaccin en onze mois',
    tag: 'Santé',
    text: 'Les vaccins à ARN messager, conçus en quelques jours sur ordinateur, sauvent des millions de vies. La science ouverte bat son record de vitesse.',
  },
  {
    year: 2021,
    era: 'souvenirs',
    title: 'L’œil de Webb s’ouvre',
    tag: 'Exploration',
    text: 'Le télescope James-Webb contemple les premières lueurs de l’Univers, tandis qu’Ingenuity fait voler un hélicoptère dans le ciel de Mars.',
  },
  {
    year: 2022,
    era: 'souvenirs',
    title: 'L’étincelle de fusion',
    tag: 'Énergie',
    text: 'Au NIF, une réaction de fusion produit plus d’énergie qu’elle n’en reçoit. L’étoile en bouteille n’est plus une métaphore.',
  },
  {
    year: 2026,
    era: 'present',
    title: 'Vous êtes ici',
    tag: 'Présent',
    text: 'La 20e Nuit de l’Info. Une génération de Nuitudiants code toute une nuit pour imaginer ce qui vient après. Tout ce qui suit est à écrire.',
  },
  {
    year: 2029,
    era: 'avenir',
    title: 'La santé devient prédictive',
    tag: 'Santé',
    text: 'Des réseaux d’IA médicale détectent les maladies des années avant les symptômes. On ne soigne plus seulement : on anticipe, ensemble.',
  },
  {
    year: 2032,
    era: 'avenir',
    title: 'Première centrale à fusion',
    tag: 'Énergie',
    text: 'Une centrale à fusion raccordée au réseau alimente sa première ville. Une énergie propre, dense et quasi inépuisable entre dans le quotidien.',
  },
  {
    year: 2034,
    era: 'avenir',
    title: 'Les coraux repeuplent les mers',
    tag: 'Vivant',
    text: 'Des récifs imprimés en 3D et des coraux thermorésistants recolonisent les mers chaudes. Le bleu redevient une couleur d’avenir.',
  },
  {
    year: 2036,
    era: 'avenir',
    title: 'Premier village lunaire habité',
    tag: 'Exploration',
    text: 'Une station lunaire internationale accueille des équipages en rotation permanente. La Terre a désormais un balcon sur elle-même.',
  },
  {
    year: 2039,
    era: 'avenir',
    title: 'Babel devient réalité',
    tag: 'Lien',
    text: 'La traduction ambiante efface la barrière des langues : deux inconnus se comprennent instantanément, sans jamais perdre leurs accents.',
  },
  {
    year: 2041,
    era: 'avenir',
    title: 'Cent villes éponges',
    tag: 'Climat',
    text: 'Cent métropoles végétalisées absorbent les pluies extrêmes et rafraîchissent leurs habitants. La nature n’est plus décor : c’est l’infrastructure.',
  },
  {
    year: 2044,
    era: 'avenir',
    title: 'Le dernier plastique vierge',
    tag: 'Industrie',
    text: 'L’économie circulaire boucle la boucle : le plastique vierge est retiré du commerce mondial. Les déchets d’hier sont les ressources de demain.',
  },
  {
    year: 2046,
    era: 'avenir',
    title: 'Ce musée existe',
    tag: 'Transmission',
    text: 'Vingt ans après votre départ, le musée ouvre ses portes. Chaque salle prouve la même chose : l’avenir n’arrive pas — il se construit.',
  },
];

export const ROOMS: Room[] = [
  {
    id: 'energies',
    index: 'I',
    name: 'Salle des Énergies Infinies',
    subtitle: 'Fusion, soleils artificiels et réseaux vivants',
    icon: 'zap',
    hue: '36 55% 33%',
    quote: '« Nous avons cessé de brûler le passé. Nous avons appris à allumer le futur. »',
    exhibits: [
      {
        name: 'L’étincelle du NIF',
        text: 'La capsule de 2022 qui a produit plus d’énergie que le laser ne lui en a donné. Sous verre, refroidie, historique.',
      },
      {
        name: 'Maquette d’Hélios-1',
        text: 'La première centrale à fusion commerciale de 2032, reproduite à l’échelle 1:500, bobines supraconductrices comprises.',
      },
      {
        name: 'Le Mur des Grids',
        text: 'Une fresque interactive des réseaux électriques de 2040, où chaque toit, chaque batterie, chaque rue partage son énergie.',
      },
    ],
  },
  {
    id: 'vivant',
    index: 'II',
    name: 'Salle du Vivant Régénéré',
    subtitle: 'Coraux sauvés, forêts revenues, espèces reconquises',
    icon: 'leaf',
    hue: '145 34% 28%',
    quote: '« La nature n’avait pas besoin que nous la dominions. Elle attendait que nous la rejoignions. »',
    exhibits: [
      {
        name: 'Récif n° 12 de la Grande Barrière',
        text: 'Un fragment de corail thermorésistant imprimé en 2031, aujourd’hui colonisé par quarante espèces.',
      },
      {
        name: 'L’Herbier des forêts urbaines',
        text: 'Les feuilles des 100 villes éponges de 2041, pressées et classées : le poumon de chaque métropole, sur papier.',
      },
      {
        name: 'Le retour du saumon',
        text: 'Le récit filmé des rivières renaturées d’Europe, où le saumon sauvage est remonté dès 2037.',
      },
    ],
  },
  {
    id: 'horizons',
    index: 'III',
    name: 'Salle des Horizons',
    subtitle: 'La Lune, Mars, et les lueurs du commencement',
    icon: 'rocket',
    hue: '208 34% 35%',
    quote: '« Nous n’avons pas quitté la Terre. Nous avons élargi ce que “chez nous” voulait dire. »',
    exhibits: [
      {
        name: 'Le gant d’Ingenuity',
        text: 'Le gant du technicien qui a réparé le petit hélicoptère de Mars. Taché de poussière rouge. Officiellement inestimable.',
      },
      {
        name: 'Première image de Webb',
        text: 'Tirage grand format des premières galaxies visibles, accroché face au hublot du village lunaire de 2036.',
      },
      {
        name: 'Sol lunaire compacté',
        text: 'La brique de régolithe avec laquelle on a construit les premiers murs habités de la Lune.',
      },
    ],
  },
  {
    id: 'intelligences',
    index: 'IV',
    name: 'Salle des Intelligences',
    subtitle: 'IA bienveillantes, savoir ouvert, traduction universelle',
    icon: 'brain',
    hue: '188 30% 32%',
    quote: '« La machine n’a jamais remplacé la pensée. Elle lui a offert des épaules où s’asseoir. »',
    exhibits: [
      {
        name: 'Le serveur d’AlphaGo',
        text: 'Une lame du rack qui a appris le go. À côté, la pierre blanche de la 37e main de la deuxième partie.',
      },
      {
        name: 'L’oreille de Babel',
        text: 'Le prototype de traduction ambiante de 2039 : deux visiteurs s’y parlent sans langue commune, et rient ensemble.',
      },
      {
        name: 'La Bibliothèque Ouverte',
        text: 'L’archive de tous les savoirs rendus libres entre 2020 et 2046 : 400 millions de documents, consultables par n’importe qui.',
      },
    ],
  },
  {
    id: 'solidarites',
    index: 'V',
    name: 'Salle des Solidarités',
    subtitle: 'Santé pour tous, villes humaines, éducation sans frontières',
    icon: 'heart',
    hue: '14 48% 40%',
    quote: '« Le progrès ne comptait que s’il descendait jusqu’à la dernière personne de la dernière rue. »',
    exhibits: [
      {
        name: 'Le carnet de santé prédictif',
        text: 'Le premier dossier médical qui a annoncé une maladie avant qu’elle n’existe — et la lettre de remerciement de la patiente.',
      },
      {
        name: 'Plan de la ville éponge n° 1',
        text: 'Les plans d’origine de la première métropole végétalisée, annotés à la main par ses habitants.',
      },
      {
        name: 'La classe sans murs',
        text: 'Une salle de classe de 2030 reconstituée : quarante pays, un seul cours, aucune frontière.',
      },
    ],
  },
  {
    id: 'hasards',
    index: 'VI',
    name: 'Salle des Hasards Heureux',
    subtitle: 'Erreurs fécondes, bricolages de génie, concours Lépine',
    icon: 'sparkles',
    hue: '32 62% 34%',
    quote: '« L’Humanité n’a pas seulement du génie. Elle a de la chance — et elle sait la garder. »',
    exhibits: [
      {
        name: 'La boîte de Pétri oubliée',
        text: 'Hommage à tous les moisissures accidentelles : sans elles, pas de pénicilline, pas de vaccins modernes.',
      },
      {
        name: 'Le tiroir du Concours Lépine',
        text: 'Cent vingt ans d’inventions modestes — boutons, charnières, astuces — qui ont changé le quotidien de milliards de mains.',
      },
      {
        name: 'L’écran cassé de 2028',
        text: 'L’écran fêlé dont la panne a révélé, par hasard, le procédé des écrans auto-cicatrisants de 2030.',
      },
    ],
  },
];

export const CURIOSITIES: Curiosity[] = [
  {
    icon: 'flask-conical',
    title: 'Le Cabinet des Échecs Fertiles',
    text: 'Chaque vitrine raconte une catastrophe de laboratoire devenue découverte : colle trop faible devenue Post-it, four à micro-ondes né d’une barre chocolat fondue.',
  },
  {
    icon: 'wrench',
    title: 'Le Grenier du Concours Lépine',
    text: 'Les inventions qui ne changent pas l’Histoire mais changent la vie : la poignée ergonomique, le bec verseur anti-goutte, la pile bouton.',
  },
  {
    icon: 'sprout',
    title: 'L’Herbier Numérique',
    text: 'Pour chaque espèce végétale sauvée entre 2026 et 2046, une graine réelle et son génome complet, conservés côte à côte.',
  },
  {
    icon: 'hand-heart',
    title: 'La Galerie des Gestes',
    text: 'Des photographies anonymes : une main tendue, un outil partagé, un cours improvisé. Les réussites sans prix Nobel.',
  },
  {
    icon: 'message-circle-heart',
    title: 'Le Mur des Mercis',
    text: 'Des milliers de mots laissés par les visiteurs de 2046 aux équipes d’aujourd’hui. Certains vous sont peut-être adressés.',
  },
  {
    icon: 'telescope',
    title: 'L’Observatoire des Presque',
    text: 'Les inventions qui ont failli ne jamais exister, sauvées d’une nuit, d’un email, d’une insomnie — comme ce musée.',
  },
];

export const TOUR_STOPS: TourStop[] = [
  {
    target: '#hall',
    title: 'Hall d’entrée',
    text: 'Bienvenue. Vous tenez le fil de quarante années de réussites humaines. Suivez-moi, la visite commence doucement.',
    dwellMs: 6000,
  },
  {
    target: '#prologue',
    title: 'Le vestibule du temps',
    text: 'C’est ici que vos souvenirs de 2046 ont été consignés avant de s’effacer. Chaque ligne est un fragment de voyage.',
    dwellMs: 7000,
  },
  {
    target: '#frise',
    title: 'La Frise des Quarante Ans',
    text: 'De la poussière de comète de 2006 au musée de 2046 : quarante ans, seize jalons, un seul fil. Faites défiler le temps.',
    dwellMs: 9000,
  },
  {
    target: '#salles',
    title: 'Les six salles',
    text: 'Énergies, vivant, horizons, intelligences, solidarités, hasards : six façons de croire en l’Humain.',
    dwellMs: 8000,
  },
  {
    target: '#collections',
    title: 'Les collections insolites',
    text: 'Ici, on célèbre les ratés glorieux et les bricolages de génie. Le génie humain est aussi un artisanat.',
    dwellMs: 7000,
  },
  {
    target: '#epilogue',
    title: 'Le dernier mot',
    text: 'La visite se termine où tout commence : en 2026, entre vos mains. L’avenir n’attend que d’être codé. Bonne Nuit de l’Info.',
    dwellMs: 9000,
  },
];

export const EPILOGUE_TITLE = 'L’avenir ne se visite pas.\nIl se construit.';
export const EPILOGUE_TEXT =
  'Ce musée n’existe pas encore. Chaque salle, chaque vitrine, chaque merci du mur attend d’être inventé — par des savants un peu fous, des collectifs passionnés, des hasards heureux, et peut-être par vous, cette nuit.';
