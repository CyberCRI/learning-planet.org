/**
 * Content of the hidden French page /fr/festival-de-lapprendre/.
 *
 * HOW TO FILL A GAP LATER
 * - Dates:       set `dates` to a string (e.g. '23 et 24 janvier 2027'). `null` prints "Dates à venir".
 * - Description: replace `description: null` with a list of blocks:
 *                { type: 'p', text } | { type: 'ul', items: [...] }. `null` prints "Programme à venir".
 * - Link:        set `link` to the full https URL. `null` prints "Lien à venir" and no button.
 * - Email:       optional. Set `email` to the organiser's public contact address; it prints as a mailto link next to the button.
 * - Organiser logo: import a PNG/SVG from src/assets/festival-apprendre/ and set
 *                `organiser.logo` to it (plus `organiser.logoAlt` if the alt must differ from the name).
 *                The slot already exists in FdaFestival.astro; with no logo only the name shows.
 * - Organisers' kit (/fr/festival-de-lapprendre/kit/): copy in `fdaKit` at the end of this file.
 * Typography: strings use U+00A0 (non-breaking space) before « » and before ! ? : ;
 * Write it as   so it stays visible in review. Do not "improve" the wording here.
 */
import type { ImageMetadata } from 'astro';
import festivalBlack from '~/assets/festival-apprendre/festival-apprendre-black.png';
import festivalWhite from '~/assets/festival-apprendre/festival-apprendre-white.png';
import brestBlack from '~/assets/festival-apprendre/brest-black.png';
import lyonBlack from '~/assets/festival-apprendre/lyon-black.png';
import naBlack from '~/assets/festival-apprendre/nouvelle-aquitaine-black.png';
import stetBlack from '~/assets/festival-apprendre/saint-etienne-black.png';
import fdaAssets from '~/data/fda-kit-assets.json';

export type DescriptionBlock =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] };

export type CityColour = 'blue' | 'coral' | 'yellow' | 'green';

export interface FdaFestival {
  slug: string;
  /** City name as printed in the h2 and the index. */
  city: string;
  colour: CityColour;
  logo: ImageMetadata;
  logoAlt: string;
  organiser: { name: string; logo?: ImageMetadata; logoAlt?: string };
  /** null = not known yet */
  dates: string | null;
  /** null = not supplied yet */
  description: DescriptionBlock[] | null;
  /** null = not supplied yet */
  link: string | null;
  /** Optional public contact address of the organiser, printed as a mailto link next to the button. */
  email?: string;
}

export const fdaPage = {
  title: 'Festival de l’Apprendre 2027',
  /** Hero: small line above the headline. `sup` prints as a superscript. */
  kicker: { num: '8', sup: 'e', text: 'édition' },
  /** Hero headline: the facts. The logo above it carries the name. */
  headline: 'Quatre festivals en France, du 19\u00A0au\u00A030 janvier\u00A02027',
  /** Hero: sentence under the headline; it introduces the list of festivals next to it. */
  standfirst: 'Chaque festival a ses dates, son programme et son organisateur. Choisissez le vôtre.',
  logo: { black: festivalBlack, white: festivalWhite, alt: 'Festival de l’Apprendre' },
  intro: [
    'Initié en janvier 2020 par la Maison de l’Apprendre de Lyon, le Festival de l’Apprendre s’est développé au fil des ans comme la version française du Learning Planet Festival initié la même année par le Learning Planet Institute et l’UNESCO afin de célébrer la Journée internationale de l’éducation (24 janvier). Chaque année, les festivals s’articulent autour du thème « Apprendre à prendre soin de soi, des autres et de la planète ».',
    'Fort de son ancrage territorial, le Festival de l’Apprendre réunit les acteurs engagés des communautés éducatives locales autour de priorités partagées. Pour sa 8e édition en janvier 2027, le Festival de l’Apprendre propose une programmation variée en Aquitaine, à Brest, Lyon et Saint-Étienne.',
  ],
  /** Meta description: second sentence of the second intro paragraph, verbatim. */
  description:
    'Pour sa 8e édition en janvier 2027, le Festival de l’Apprendre propose une programmation variée en Aquitaine, à Brest, Lyon et Saint-Étienne.',
  facts: [
    { big: '8', sup: 'e', label: 'édition' },
    { big: '24 janvier', label: 'Journée internationale de l’éducation' },
    { big: '4', label: 'territoires', detail: 'Aquitaine, Brest, Lyon, Saint-Étienne' },
  ] as { big: string; sup?: string; label: string; detail?: string }[],
  closing: {
    label: 'Learning Planet Festival\u00A0— 25–29 janvier 2027',
    mission: 'Apprendre à prendre soin de soi, des autres et de la planète',
  },
  ui: {
    indexLabel: 'Les festivals',
    organisedBy: 'Organisé par',
    dates: 'Dates',
    moreInfo: 'Plus d’information',
    datesMissing: 'Dates à venir',
    descriptionMissing: 'Programme à venir',
    linkMissing: 'Lien à venir',
    backToTop: 'Retour en haut',
  },
};

export const festivals: FdaFestival[] = [
  {
    slug: 'brest',
    city: 'Brest',
    colour: 'blue',
    logo: brestBlack,
    logoAlt: 'Festival de l’Apprendre Brest',
    organiser: { name: 'La PAM Brest' },
    dates: '23 et 24 janvier 2027',
    description: [
      { type: 'p', text: 'L’édition 2027 du Festival de l’Apprendre de Brest aura pour thèmes principaux :' },
      {
        type: 'ul',
        items: [
          'L’adaptation des modes de vie au monde de demain à l’heure du dérèglement climatique. L’accent sera mis sur les pratiques écologiques et économiques du quotidien (gestions des ressources, usages responsables des technologies dont l’IA, etc.).',
          'L’accessibilité aux arts : musique, peinture, danse, écriture, etc.',
          'La valorisation du patrimoine culturel local : à l’échelle du Pays de l’Iroise.',
        ],
      },
      {
        type: 'p',
        text: 'Le Festival est une rencontre festive et ouverte à tous·tes pour découvrir et expérimenter à travers plusieurs ateliers, dans la curiosité et le partage pour « apprendre à prendre soin de soi, des autres et de la planète » !',
      },
    ],
    link: 'https://www.lapambrest.fr/festival-de-lapprendre-la-pam-brest',
  },
  {
    slug: 'lyon',
    city: 'Lyon',
    colour: 'coral',
    logo: lyonBlack,
    logoAlt: 'Festival de l’Apprendre Lyon',
    organiser: { name: 'La Maison de l’Apprendre' },
    dates: '20 et 26 janvier 2027',
    description: [
      {
        type: 'p',
        text: 'En janvier 2027, à quelques mois de l’élection présidentielle et législative, le Festival de l’Apprendre revient avec un format inédit et vous propose de répondre à une question simple : quelles propositions aimerait-on voir sur l’éducation et la jeunesse dans les programmes des candidats ?',
      },
      {
        type: 'p',
        text: 'Deux journées seront proposées aux acteurs éducatifs du territoire (éducation populaire, éducation nationale, collectivités, petite enfance, insertion, orientation, protection de l’enfance…) pour se rencontrer, prendre du recul sur leurs pratiques et produire des recommandations argumentées, qui seront ensuite transmises aux candidats à la présidentielle et aux décideurs politiques locaux.',
      },
    ],
    link: 'https://www.maisondelapprendre.org/festival-de-l-apprendre',
  },
  {
    slug: 'nouvelle-aquitaine',
    city: 'Nouvelle-Aquitaine',
    colour: 'yellow',
    logo: naBlack,
    logoAlt: 'Festival de l’Apprendre Nouvelle-Aquitaine',
    organiser: { name: 'ISFEC François d’Assise' },
    dates: 'du 19 au 29 janvier 2027',
    description: [
      { type: 'p', text: 'Un format mini mais une envie maxi de célébrer l’apprentissage tout au long de la vie' },
      {
        type: 'p',
        text: 'La 4ᵉ édition du Festival de l’Apprendre à Bordeaux et en Nouvelle-Aquitaine s’annonce comme un temps fort de coopération, de curiosité et d’inspiration.',
      },
      {
        type: 'p',
        text: 'Nous proposerons des événements de qualité GRATUIT (Atelier, conférence,\u00A0…) pour faire rayonner les initiatives locales au sein d’un mouvement mondial.',
      },
      { type: 'p', text: 'Célébrons ensemble l’éducation !' },
      {
        type: 'p',
        text: 'Parce qu’apprendre, c’est vivre : partout, tout le temps, et à tout âge. Chacun de nous contribue à la construction d’un écosystème favorable à l’éducation dans notre région pour développer une société apprenante !',
      },
    ],
    link: 'https://vocabulaire-musical.my.canva.site/site-festival-na-2027',
    email: 'bordeaux.festivaldelapprendre@gmail.com',
  },
  {
    slug: 'saint-etienne',
    city: 'Saint-Étienne',
    colour: 'green',
    logo: stetBlack,
    logoAlt: 'Festival de l’Apprendre Saint-Étienne',
    organiser: { name: 'Le Centre CREAL' },
    dates: 'vendredi 29 et samedi 30 janvier 2027',
    description: [
      {
        type: 'p',
        text: 'La 4ème édition du Festival de l’Apprendre Saint-Étienne, c’est une quinzaine d’événements sur deux après-midis pour explorer de nouvelles façons d’apprendre ensemble\u00A0!',
      },
      {
        type: 'ul',
        items: [
          'Vendredi 29 janvier, 14h\u00A0-\u00A019h, au Réseau Canopé 42\u00A0: Faire communauté pour apprendre\u00A0— Retour d’expérience Festival de Lyon, Forum ouvert participatif, escape-game et ateliers collaboratifs pour insuffler forme et suite à la communauté de l’Apprendre stéphanoise.',
          'Samedi 30 janvier, 14h\u00A0-\u00A019h, À Terrain des Saveurs & l’Espace Boris Vian\u00A0: Prendre soin de soi, des autres et de la planète\u00A0— Des ateliers pour se rencontrer en faisant\u00A0: cuisine, balade urbaine dessinée, jeux plurilingues, contes, Qi gong, exposition et ciné-débat.',
        ],
      },
      { type: 'p', text: 'Entrée libre et convivialité garantie de l’accueil au pot de clôture\u00A0!' },
    ],
    link: 'https://festivaldelapprendre-saint-etienne.fr/',
  },
];

/**
 * Organisers' communication kit: /fr/festival-de-lapprendre/kit/ (page src/pages/fr/festival-de-lapprendre/kit/index.astro,
 * components FdaKit.astro and FdaKitBand.astro, canvas script src/scripts/fda-kit-generator.ts).
 * French only. The only link to the page is the band on the Festival de l'Apprendre page.
 */
export const fdaKit = {
  /** Bare path of the page (also listed in FRENCH_PAGES and FRENCH_ONLY_PAGES, src/config.ts). */
  path: 'festival-de-lapprendre/kit',
  title: 'Kit de communication du Festival de l’Apprendre 2027',
  description:
    'Créez le visuel de votre événement du Festival de l’Apprendre 2027\u00A0: choisissez votre festival, saisissez les informations et téléchargez l’image.',
  head: {
    eyebrow: 'Festival de l’Apprendre 2027',
    title: 'Kit de communication',
    intro:
      'Vous organisez un événement dans le cadre du Festival de l’Apprendre\u00A0? Ajoutez l’anneau du festival à votre photo de profil, puis créez le visuel de votre événement. Les affiches du festival sont à télécharger plus bas.',
    back: 'Retour au Festival de l’Apprendre',
  },
  /** Band on the Festival de l'Apprendre page. */
  band: {
    eyebrow: 'Kit de communication',
    title: 'Vous organisez un événement\u00A0?',
    text: 'Créez un visuel aux couleurs de votre festival\u00A0: choisissez votre festival, saisissez les informations de votre événement et téléchargez l’image.',
    cta: 'Créer mon visuel',
  },
  /** Posters block (FdaKitPosters.astro). Files and sizes: `fdaPosters` below. */
  posters: {
    eyebrow: 'À télécharger',
    title: 'Affiches',
    aiNote: 'Les affiches ont été créées par le Learning Planet Institute avec l’aide de l’IA.',
    aiNoteLink: 'Voir les mentions légales',
    /** Short on purpose: the line above the link gives the format, and a longer label wraps under the two vertical posters on phones. */
    download: 'Télécharger',
  },
  generator: {
    eyebrow: 'Votre événement',
    title: 'Créez vos visuels',
    festivalDates: 'Dates du festival\u00A0:',
    titleLabel: 'Titre de l’événement',
    whenLabel: 'Date et heure',
    whenHelper: 'Exemple\u00A0: samedi 23 janvier, 14\u00A0h\u00A0–\u00A016\u00A0h',
    placeLabel: 'Lieu',
    placeHelper: 'Exemple\u00A0: nom du lieu, ville',
    orgLabel: 'Organisé par',
    optional: 'facultatif',
    formatLabel: 'Format',
    square: 'Carré',
    portrait: 'Portrait',
    download: 'Télécharger le visuel',
    missing: 'Saisissez le titre de l’événement pour télécharger le visuel.',
    privacy: 'Votre photo reste sur votre appareil. Rien n’est envoyé ni enregistré.',
    noJs: 'Ce générateur a besoin de JavaScript.',
    previewAlt: 'Aperçu du visuel',
    cardTitle: 'Le visuel de votre événement',
    logoLabel: 'Logo du festival',
    /** First logo choice: the Festival de l'Apprendre logo with no city. */
    general: 'Général',
    photoNote: 'La photo et son cadrage viennent de «\u00A0Votre photo de profil\u00A0» ci-dessus. Sans photo, le visuel garde son décor.',
    ring: {
      title: 'Votre photo de profil',
      choose: 'Choisir une photo',
      change: 'Choisir une autre photo',
      dropHint: 'ou déposez une photo sur l’aperçu',
      previewLabel: 'Aperçu de la photo. Faites glisser la photo, ou utilisez les flèches du clavier, pour la déplacer.',
      zoom: 'Zoom',
      reset: 'Réinitialiser',
      download: 'Télécharger la photo',
      profile: 'Profil',
      feed: 'Fil',
      steps: ['Choisissez une photo et ajustez-la.', 'Téléchargez l’image.', 'Sur votre profil, changez votre photo et importez la nouvelle image.'],
      loaded: 'Photo chargée.',
      notImage: 'Ce fichier n’est pas une image. Choisissez une photo JPG, PNG ou WebP.',
    },
  },
  /** Text drawn on the visual. */
  card: {
    organisedBy: 'Organisé par',
    /** Footer, left: "8" + raised "e" + the rest. */
    edition: { num: '8', sup: 'e', rest: 'édition · janvier 2027' },
    /** Footer, right. */
    theme: fdaPage.closing.mission,
    /** Shown in the preview only while every text field is empty. */
    placeholder: { title: 'Titre de votre événement', when: 'Date et heure', place: 'Lieu' },
  },
};

/**
 * Posters of the organisers' kit: the French posters of the Learning Planet Festival with the Festival de
 * l'Apprendre logo, the lockup label "Avec le soutien de" and the address of the Festival de l'Apprendre page
 * (user requests 2026-12-18). The date on them is the range of the four French festivals, 19–30 January.
 * `key` is the end of the file name (festival-de-lapprendre-2027-affiche-<key>.png).
 * Files: public/kit/fda/. Sizes: src/data/fda-kit-assets.json, written by scripts/build-fda-kit-assets.mjs.
 */
const FDA_POSTER_FORMATS = [
  {
    key: 'paysage',
    label: 'Paysage',
    row: 1,
    alt: 'Affiche paysage. Un arbre peuplé de lecteurs à droite. À gauche, le logo du Festival de l’Apprendre, les dates 19–30 janvier 2027, l’adresse learning-planet.org/fr/festival-de-lapprendre, et les logos du Learning Planet Institute et de l’UNESCO sous la mention «\u00A0Avec le soutien de\u00A0».',
  },
  {
    key: 'carre',
    label: 'Carré',
    row: 1,
    alt: 'Affiche carrée. Un arbre peuplé de lecteurs à droite. À gauche, le logo du Festival de l’Apprendre, les dates 19–30 janvier 2027, l’adresse learning-planet.org/fr/festival-de-lapprendre, et les logos du Learning Planet Institute et de l’UNESCO sous la mention «\u00A0Avec le soutien de\u00A0».',
  },
  {
    key: 'portrait-4x5',
    label: 'Portrait 4:5',
    row: 2,
    alt: 'Affiche portrait sur fond crème, avec des feuilles dans le coin supérieur. Le logo du Festival de l’Apprendre, 19–30 janvier 2027, «\u00A0Autour de la Journée internationale de l’éducation\u00A0», l’adresse learning-planet.org/fr/festival-de-lapprendre, avec le soutien du Learning Planet Institute et de l’UNESCO.',
  },
  {
    key: 'vertical-1',
    label: 'Vertical 9:16 (1)',
    row: 2,
    alt: 'Affiche verticale. Le logo du Festival de l’Apprendre, les dates 19–30 janvier 2027 et l’adresse learning-planet.org/fr/festival-de-lapprendre en haut, un arbre peuplé de lecteurs en dessous, les logos du Learning Planet Institute et de l’UNESCO en bas.',
  },
  {
    key: 'vertical-2',
    label: 'Vertical 9:16 (2)',
    row: 2,
    alt: 'Affiche verticale, seconde mise en page. Le logo du Festival de l’Apprendre, les dates 19–30 janvier 2027 et l’adresse learning-planet.org/fr/festival-de-lapprendre en haut, l’arbre de lecteurs occupant plus de place, les logos du Learning Planet Institute et de l’UNESCO en bas.',
  },
] as const;

const fdaPosterFiles = Object.fromEntries(fdaAssets.posters.map((a) => [a.file.split('/').pop()!, a]));
/** File size the French way: "4,3 Mo", "850 ko". */
const frBytes = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')}\u00A0Mo` : `${Math.round(n / 1e3)}\u00A0ko`);

export const fdaPosters = FDA_POSTER_FORMATS.map((f) => {
  const a = fdaPosterFiles[`festival-de-lapprendre-2027-affiche-${f.key}.png`];
  return { ...f, ...a, ratio: a.width / a.height, dims: `${a.width} × ${a.height} px`, size: frBytes(a.bytes) };
});
