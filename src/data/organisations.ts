/**
 * Organisations that host programme sessions. Each one is stored once and
 * sessions refer to it by id (`hosts` in programme.ts).
 *
 * `logo` points at a processed copy in public/partners/hosts/, made by
 * scripts/process-host-logos.mjs (trimmed, 96px high, WebP). Leave `logo` out
 * when there is no usable file: the page then shows the name only, which is
 * already in the session's host line.
 *
 * `website` is filled in only where the site already lists the organisation
 * (src/data/partners.json).
 */
export type Organisation = {
  id: string;
  name: string;
  logo?: { src: string; width: number; height: number };
  website?: string;
};

export const organisations: Organisation[] = [
  {
    id: 'beyond-education',
    name: 'Beyond Education',
    logo: { src: 'partners/hosts/beyond-education.webp', width: 358, height: 96 },
    website: 'https://beyondeducation.tech/',
  },
  {
    id: 'brookings-institution',
    name: 'Brookings Institution',
    logo: { src: 'partners/hosts/brookings-institution.webp', width: 765, height: 96 },
  },
  {
    id: 'cambridge',
    name: 'Cambridge University Press & Assessment',
    logo: { src: 'partners/hosts/cambridge.webp', width: 570, height: 96 },
  },
  {
    id: 'climate-kic',
    name: 'Climate KIC',
    logo: { src: 'partners/hosts/climate-kic.webp', width: 291, height: 96 },
    website: 'https://www.climate-kic.org/',
  },
  {
    id: 'club-of-rome',
    name: 'The Club of Rome',
    logo: { src: 'partners/hosts/club-of-rome.webp', width: 112, height: 96 },
    website: 'https://www.clubofrome.org/',
  },
  {
    id: 'deeply-human',
    name: 'Deeply Human',
    logo: { src: 'partners/hosts/deeply-human.webp', width: 613, height: 96 },
  },
  {
    id: 'dream-a-dream',
    name: 'Dream a Dream',
    logo: { src: 'partners/hosts/dream-a-dream.webp', width: 96, height: 96 },
    website: 'https://dreamadream.org/',
  },
  // No logo received yet: name in text only.
  { id: 'fifth-element', name: 'The Fifth Element' },
  { id: 'university-of-toronto', name: 'University of Toronto' },
  {
    id: 'global-student-forum',
    name: 'Global Student Forum',
    logo: { src: 'partners/hosts/global-student-forum.webp', width: 138, height: 96 },
    website: 'https://www.globalstudentforum.org/',
  },
  {
    id: 'hundred',
    name: 'HundrED',
    logo: { src: 'partners/hosts/hundred.webp', width: 485, height: 96 },
  },
  {
    id: 'international-baccalaureate',
    name: 'International Baccalaureate',
    logo: { src: 'partners/hosts/international-baccalaureate.webp', width: 96, height: 96 },
  },
  {
    id: 'learning-planet-institute',
    name: 'Learning Planet Institute',
    logo: { src: 'partners/hosts/learning-planet-institute.webp', width: 104, height: 96 },
    website: 'https://learningplanetinstitute.org/en',
  },
  {
    id: 'million-peacemakers',
    name: 'Million Peacemakers',
    logo: { src: 'partners/hosts/million-peacemakers.webp', width: 301, height: 96 },
  },
  {
    id: 'oecd',
    name: 'OECD',
    logo: { src: 'partners/hosts/oecd.webp', width: 402, height: 96 },
    website: 'https://www.oecd.org',
  },
  {
    id: 'pass-kindness-forward',
    name: 'Pass Kindness Forward',
    logo: { src: 'partners/hosts/pass-kindness-forward.webp', width: 320, height: 96 },
  },
  {
    id: 'salzburg-global',
    name: 'Salzburg Global',
    logo: { src: 'partners/hosts/salzburg-global.webp', width: 382, height: 96 },
    website: 'https://www.salzburgglobal.org/',
  },
  {
    id: 'teach-for-all',
    name: 'Teach For All',
    logo: { src: 'partners/hosts/teach-for-all.webp', width: 393, height: 96 },
  },
];
