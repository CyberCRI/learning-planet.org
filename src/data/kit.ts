/**
 * Partner communication kit — copy and structure as data (page: src/pages/kit/index.astro).
 *
 * HOW TO EDIT
 * - Visible kit text is in KIT below. Festival facts (dates, numbers, questions, the
 *   "about" paragraph, contact addresses) are NOT typed here: they are read from
 *   src/site.ts, src/data/themes.ts, src/data/programme.ts and src/data/whoWeAre.ts.
 *   Change them there.
 * - The text copied by "Copy the post" is built by `postText()` below. The question and the
 *   dates come from data; the link is filled in by the page script as the partner types.
 * - Poster and logo labels, alt text and file names are in POSTERS and LOGOS. Sizes and
 *   pixel dimensions come from src/data/kit-assets.json (written by scripts/build-kit-assets.mjs).
 * - The speaker and host posts (KitBadges) are built by `badgePosts()` below from the programme
 *   data; the speaker and host statements are in BADGE_STATEMENTS.
 * - Never write "LPF" in visible copy. Write "Learning Planet Festival".
 */
import { EDITION, IMPACT, LINKS } from '~/site';
import { themes } from '~/data/themes';
import { days, sessions } from '~/data/programme';
import { intro as aboutIntro } from '~/data/whoWeAre';
import assets from '~/data/kit-assets.json';
import en from '~/i18n/en.json';

/* ---------------------------------------------------------------- dates (from programme.ts) */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const parts = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m: m - 1, d, wd: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
};

/** "27–29 January" from the dates of a list of days. */
function range(list: { date: string }[]): string {
  const a = parts(list[0].date);
  const b = parts(list[list.length - 1].date);
  if (a.d === b.d && a.m === b.m) return `${a.d} ${MONTHS[a.m]}`;
  return a.m === b.m ? `${a.d}–${b.d} ${MONTHS[a.m]}` : `${a.d} ${MONTHS[a.m]}–${b.d} ${MONTHS[b.m]}`;
}
/** "Monday 25 January" */
function dayName(iso: string): string {
  const p = parts(iso);
  return `${WEEKDAYS[p.wd]} ${p.d} ${MONTHS[p.m]}`;
}

export const IN_PERSON_RANGE = range(days.filter((d) => d.format === 'in-person'));
export const ONLINE_RANGE = range(days.filter((d) => d.format === 'online'));
export const FORMAT_IN_PERSON = `In person · Paris · by invitation — ${IN_PERSON_RANGE}`;
export const FORMAT_ONLINE = `Online · open to all — ${ONLINE_RANGE}`;

/* ---------------------------------------------------------------- the link */

export const CAMPAIGN = 'lpf27-kit';

/* ---------------------------------------------------------------- the post */

export const POST_BODY = `The Learning Planet Festival returns on ${EDITION.when}, around the International Day of Education. The online sessions on ${ONLINE_RANGE} are free and open to all.`;

/** The exact text a partner copies. `link` is the personalised link. */
export const postText = (question: string, link: string) => `${question}\n\n${POST_BODY}\n\n${link}`;

/* ---------------------------------------------------------------- the six questions */

/**
 * Where "See the sessions" goes. This follows the day titles in programme.ts:
 *   wed-27 "Hope, peace and kindness"               → peace-citizenship
 *   thu-28 "Purpose of learning and human flourishing" → wellbeing-ehf
 *   fri-29 "Climate, AI and scaling impact"          → climate-sustainability, ai-youth-skills
 * Youth agency and Beyond 2030 have no day of their own: they go to the top of the page.
 * The ids are the section ids of the Programme page (/programme/#wed-27).
 */
export const THEME_DAY: Record<string, string | null> = {
  'youth-agency': null,
  'peace-citizenship': 'wed-27',
  'wellbeing-ehf': 'thu-28',
  'climate-sustainability': 'fri-29',
  'ai-youth-skills': 'fri-29',
  'beyond-2030': null,
};

/** Hex values of the theme colours (global.css), used only to pick a text colour that passes WCAG AA. */
const HEX: Record<string, string> = {
  '--c-green': '#00dba7',
  '--c-blue': '#6cd5ff',
  '--c-lilac': '#d6a2ff',
  '--c-coral': '#ff9473',
  '--c-yellow': '#ffcc00',
  '--c-deep-green': '#205243',
};
const INK = '#0b2b33';
const PAPER = '#fbfaf7';
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

export const questions = themes.map((t, i) => {
  const hex = HEX[t.color];
  const onInk = contrast(hex, INK);
  const onPaper = contrast(hex, PAPER);
  const on = onInk >= onPaper ? 'ink' : 'paper';
  return {
    ...t,
    n: String(i + 1).padStart(2, '0'),
    on, // 'ink' or 'paper': the text colour on the flooded row
    ratio: Math.max(onInk, onPaper),
    day: THEME_DAY[t.id] ?? null,
  };
});

/* ---------------------------------------------------------------- posters and logos */

const byFile = (list: { file: string; width: number; height: number; bytes: number; preview?: string }[]) =>
  Object.fromEntries(list.map((a) => [a.file.split('/').pop()!, a]));
const posterFiles = byFile(assets.posters);
const logoFiles = byFile(assets.logos);
const filmFiles = byFile(assets.film);

export const fmtBytes = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);

/** Label and alt text per format. `key` is the middle of the file name (lpf27-poster-<key>[-fr].png). */
const POSTER_FORMATS = [
  { key: 'landscape', label: 'Landscape', row: 1,
    alt: { en: 'Landscape poster. A tree full of readers on the right. On the left, the Learning Planet Festival logo, "Save the date", 25–29 January 2027, learning-planet.org, and the Learning Planet Institute and UNESCO logos.',
           fr: 'Affiche paysage. Un arbre peuplé de lecteurs à droite. À gauche, le logo du Learning Planet Festival, les dates 25–29 janvier 2027, learning-planet.org, et les logos du Learning Planet Institute et de l’UNESCO.' } },
  { key: 'square', label: 'Square', row: 1,
    alt: { en: 'Square poster. A tree full of readers on the right. On the left, the Learning Planet Festival logo, "Save the date", 25–29 January 2027, learning-planet.org, and the Learning Planet Institute and UNESCO logos.',
           fr: 'Affiche carrée. Un arbre peuplé de lecteurs à droite. À gauche, le logo du Learning Planet Festival, les dates 25–29 janvier 2027, learning-planet.org, et les logos du Learning Planet Institute et de l’UNESCO.' } },
  { key: '4x5', label: 'Portrait 4:5', row: 2,
    alt: { en: 'Portrait poster on a cream ground, with leaves in the top corner. The Learning Planet Festival logo, 25–29 January 2027, "Around the International Day of Education", learning-planet.org, powered by the Learning Planet Institute and UNESCO.',
           fr: 'Affiche portrait sur fond crème, avec des feuilles dans le coin supérieur. Le logo du Learning Planet Festival, 25–29 janvier 2027, « Autour de la Journée internationale de l’éducation », learning-planet.org, initié par le Learning Planet Institute et l’UNESCO.' } },
  { key: 'vertical-1', label: 'Vertical 9:16, one', row: 2,
    alt: { en: 'Vertical poster. The Learning Planet Festival logo and 25–29 January 2027 at the top, a tree full of readers below, learning-planet.org and the Learning Planet Institute and UNESCO logos at the foot.',
           fr: 'Affiche verticale. Le logo du Learning Planet Festival et les dates 25–29 janvier 2027 en haut, un arbre peuplé de lecteurs en dessous, learning-planet.org et les logos du Learning Planet Institute et de l’UNESCO en bas.' } },
  { key: 'vertical-2', label: 'Vertical 9:16, two', row: 2,
    alt: { en: 'Vertical poster, second layout. The Learning Planet Festival logo and 25–29 January 2027 at the top, with the tree of readers filling more of the page, learning-planet.org and the partner logos at the foot.',
           fr: 'Affiche verticale, seconde mise en page. Le logo du Learning Planet Festival et les dates 25–29 janvier 2027 en haut, l’arbre de lecteurs occupant plus de place, learning-planet.org et les logos des partenaires en bas.' } },
] as const;

export const posters = POSTER_FORMATS.map((f) => {
  const pick = (lang: 'en' | 'fr') => {
    const a = posterFiles[`lpf27-poster-${f.key}${lang === 'fr' ? '-fr' : ''}.png`];
    return { ...a, alt: f.alt[lang], dims: `${a.width} × ${a.height} px`, size: fmtBytes(a.bytes) };
  };
  const en_ = pick('en');
  return { key: f.key, label: f.label, row: f.row, ratio: en_.width / en_.height, en: en_, fr: pick('fr') };
});

const LOGO_DEFS = [
  { file: 'learning-planet-festival-logo-colour.png', label: 'Colour', note: 'For light backgrounds', ground: 'paper',
    alt: 'Learning Planet Festival logo, colour, with a black "Learning Planet" line' },
  { file: 'learning-planet-festival-logo-black.png', label: 'Black', note: 'One colour, for light backgrounds', ground: 'cream',
    alt: 'Learning Planet Festival logo, all black' },
  { file: 'learning-planet-festival-logo-colour-for-dark-backgrounds.png', label: 'Colour, for dark backgrounds', note: 'White "Learning Planet" line', ground: 'ink',
    alt: 'Learning Planet Festival logo, colour, with a white "Learning Planet" line' },
  { file: 'learning-planet-festival-logo-white.png', label: 'White', note: 'One colour, for dark backgrounds', ground: 'teal',
    alt: 'Learning Planet Festival logo, all white' },
] as const;

export const logos = LOGO_DEFS.map((l) => {
  const a = logoFiles[l.file];
  return { ...l, ...a, dims: `${a.width} × ${a.height} px`, size: fmtBytes(a.bytes) };
});

export const film = {
  video: { ...filmFiles['learning-planet-festival-2027-teaser.mp4'], size: fmtBytes(filmFiles['learning-planet-festival-2027-teaser.mp4'].bytes) },
  poster: filmFiles['teaser-poster.jpg'],
};

/* ---------------------------------------------------------------- speaker and host badges */

export type BadgeRole = 'speaker' | 'host';
export type BadgeLang = 'en' | 'fr';

/** The sentence on each badge image (and the first sentence of the post, in English). */
export const BADGE_STATEMENTS: Record<BadgeRole, Record<BadgeLang, string>> = {
  speaker: { en: 'I am speaking at the Learning Planet Festival 2027', fr: 'J’interviens au Learning Planet Festival 2027' },
  host: { en: 'We host a session at the Learning Planet Festival 2027', fr: 'Nous accueillons une session au Learning Planet Festival 2027' },
};

const stripTags = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** The sessions a partner can pick, grouped by day. Days with no session are left out. */
export const sessionGroups = days
  .map((d) => ({
    id: d.id,
    label: `${dayName(d.date)} · ${d.title}`,
    options: sessions
      .filter((s) => s.day === d.id && s.kind === 'session')
      .map((s) => ({ id: s.id, text: `${s.start} ${stripTags(s.title)}` })),
  }))
  .filter((g) => g.options.length > 0);

const FORMAT_SENTENCE = {
  online: `The online sessions on ${ONLINE_RANGE} are free and open to all.`,
  general: `The festival runs on ${EDITION.when}, around the International Day of Education.`,
};

/**
 * Post text per role and per session id ('' = no session). `{link}` is replaced by the page
 * script with the personalised link (+ &mtm_content=<role> and #<session id>).
 */
export const badgePosts: Record<BadgeRole, Record<string, string>> = Object.fromEntries(
  (['speaker', 'host'] as const).map((role) => {
    const statement = BADGE_STATEMENTS[role].en;
    const map: Record<string, string> = { '': `${statement}.\n\n${FORMAT_SENTENCE.general}\n\n{link}` };
    for (const s of sessions.filter((x) => x.kind === 'session')) {
      const d = days.find((x) => x.id === s.day)!;
      const sentence = d.format === 'online' ? FORMAT_SENTENCE.online : FORMAT_SENTENCE.general;
      map[s.id] = `${statement}: “${stripTags(s.title)}”, ${dayName(d.date)}, ${s.start}–${s.end} (Paris time).\n\n${sentence}\n\n{link}`;
    }
    return [role, map];
  }),
) as Record<BadgeRole, Record<string, string>>;

/* ---------------------------------------------------------------- facts */

const impactLabel = (key: string) => {
  const label = (en.impact as Record<string, string>)[key.replace('impact.', '')];
  // en.json prints "LPF" on the homepage; the kit spells the name out.
  return label.replace(/\bLPF\b/g, 'Learning Planet Festival');
};
export const numbers = IMPACT.map((s) => ({ value: `${s.value}${s.suffix}`, label: impactLabel(s.labelKey) }));

export const factDays = days.map((d) => ({ id: d.id, name: dayName(d.date), title: d.title, online: d.format === 'online' }));

export const facts = {
  dates: {
    lines: [`${EDITION.label}, ${EDITION.when}.`, `${FORMAT_IN_PERSON}.`, `${FORMAT_ONLINE}.`],
  },
  days: { lines: factDays.map((d) => `${d.name}: ${d.title}`) },
  numbers: { lines: numbers.map((n) => `${n.value} ${n.label}`) },
  about: { text: aboutIntro },
  contact: {
    media: LINKS.mediaEmail,
    festival: LINKS.contactEmail,
    lines: [`Media: ${LINKS.mediaEmail}`, `Festival team: ${LINKS.contactEmail}`],
  },
  replays: { url: LINKS.youtube2026Playlist },
};

/* ---------------------------------------------------------------- the rest of the page copy */

export const KIT = {
  title: 'Communication kit',
  metaDescription:
    'Posters, the teaser film and the logos of the Learning Planet Festival 2027, with a profile-photo ring and a post image for speakers and hosts.',
  head: {
    eyebrow: EDITION.label,
    title: 'Communication kit',
    intro:
      'Speaking or hosting a session at the Learning Planet Festival? Use this kit to create visuals with your session details and share them with your network. You’ll also find the posters, teaser film and festival logos below, ready to download.',
  },
  link: {
    eyebrow: 'Step 1',
    title: 'Your link',
    label: 'Your organisation',
    placeholder: 'Name of your organisation',
    outputLabel: 'Your link',
    copy: 'Copy link',
    helper:
      'This link carries your organisation’s name and nothing about the people who click it. It shows us which communities the festival reached.',
  },
  questions: {
    eyebrow: 'Step 2',
    title: 'Choose a question',
    copy: 'Copy the post',
    sessions: 'See the sessions',
    read: 'Read the post',
  },
  visual: {
    eyebrow: 'Downloads',
    title: 'Visuals and logos',
    aiNote: 'The posters and the teaser were created by the Learning Planet Institute with the help of AI.',
    aiNoteLink: 'See the legal notice',
    posters: 'Posters',
    langLabel: 'Poster language',
    download: 'Download PNG',
    film: 'Film',
    filmCaption: 'Teaser, 23 seconds, with sound.',
    filmDownload: 'Download MP4',
    logo: 'Logo',
    logoGuidance: 'Use the festival logo on its own. The joint logo with UNESCO is for the organisers’ own publications.',
    ics: 'Add the dates to a calendar (.ics)',
    card: 'Social card (JPG)',
  },
  badges: {
    eyebrow: 'Speakers and hosts',
    title: 'Create your visuals',
    intro: 'Add the festival ring to your profile photo, then create a post image to announce your session to your network.',
    privacy: 'Your photo stays on your device. Nothing is uploaded.',
    ring: {
      title: 'Your profile photo',
      choose: 'Choose a photo',
      change: 'Choose another photo',
      dropHint: 'or drop a photo on the preview',
      previewLabel: 'Photo preview. Drag the photo, or use the arrow keys, to move it.',
      zoom: 'Zoom',
      reset: 'Reset',
      download: 'Download PNG',
      profile: 'Profile',
      feed: 'Feed',
      steps: ['Choose a photo and adjust it.', 'Download the image.', 'On your profile, change your photo and upload the new image.'],
      overlay: 'Prefer your own editor? Download the ring alone (PNG)',
      loaded: 'Photo loaded.',
      notImage: 'This file is not an image. Choose a JPG, PNG or WebP photo.',
      overlayAlt: 'The festival ring on its own: five coloured segments around an empty circle, with the festival icon at the lower right.',
    },
    card: {
      title: 'Your post image',
      roleLabel: 'Your role',
      speaker: 'I am speaking',
      host: 'We host a session',
      langLabel: 'Language',
      sessionLabel: 'Your session',
      noSession: 'Choose your session',
      sessionHelper: 'Your session’s title, day and time go on the image. Organising your own event outside the programme? Choose “Independent event” at the end of the list.',
      independentOption: 'Independent event (not on the programme)',
      eventTitleLabel: 'Event title',
      eventWhenLabel: 'Date and time',
      eventWhenHelper: 'Write it as it should appear on the image, with the time zone. Example: Tuesday 26 January · 14:00–15:30 (Paris time)',
      nameLabel: 'Your name',
      orgLabel: 'Your organisation',
      roleOrgLabel: 'Role and organisation',
      optional: 'optional',
      formatLabel: 'Format',
      square: 'Square',
      portrait: 'Portrait',
      download: 'Download PNG',
      photoNote: 'The photo and its position come from “Your profile photo” above.',
      previewAlt: 'Preview of your post image.',
    },
    postTitle: 'Your post',
    copy: 'Copy the post',
    read: 'Read the post',
  },
  facts: {
    eyebrow: 'For your text',
    title: 'The facts',
    copy: 'Copy',
    replays: 'Replays from the 2026 festival (YouTube playlist)',
  },
  when: {
    eyebrow: 'Calendar',
    title: 'When to post',
    rows: [
      { when: '4–22 January', what: 'Share your question.' },
      { when: '24 January', what: 'International Day of Education.' },
      { when: '25–29 January', what: 'The festival week. Share the day’s sessions.' },
    ],
  },
  copied: 'Copied',
};

/* ---------------------------------------------------------------- post image generator */

const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”',
  hellip: '…', ndash: '–', mdash: '—', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç',
};
/** Plain text of a title that may hold inline HTML: tags removed, entities decoded. */
export const plainText = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
      return ENTITIES[e.toLowerCase()] ?? m;
    })
    .replace(/\s+/g, ' ')
    .trim();

const MONTHS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const WEEKDAYS_FR = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const NBSP = '\u00a0';
const frTime = (hhmm: string) => {
  const [h, m] = hhmm.split(':');
  return `${Number(h)}${NBSP}h${NBSP}${m}`;
};

/** What the post image prints for each session: title and the day-and-time line, in both languages. */
export const cardSessions = Object.fromEntries(
  sessions
    .filter((s) => s.kind === 'session')
    .map((s) => {
      const d = days.find((x) => x.id === s.day)!;
      const p = parts(d.date);
      return [
        s.id,
        {
          title: plainText(s.title),
          en: `${dayName(d.date)} · ${s.start}–${s.end} (Paris time)`,
          fr: `${WEEKDAYS_FR[p.wd]} ${p.d} ${MONTHS_FR[p.m]} · ${frTime(s.start)} – ${frTime(s.end)} (heure de${NBSP}Paris)`,
        },
      ];
    }),
);

/** Value of the last option of the session list: an event that is not on the programme. The partner types its title, date and time. */
export const INDEPENDENT_ID = 'independent';

/** The fixed texts drawn on the post image. */
export const CARD_TEXT = {
  en: {
    statement: { speaker: 'I am speaking at', host: 'We host a session at' },
    // `independentNote`: the small grey line under the title and the date of an event that is not on the programme
    independentNote: 'Independent event hosted as part of the Festival',
    dates: `${EDITION.when}`,
  },
  fr: {
    statement: { speaker: 'J’interviens au', host: 'Nous accueillons une session au' },
    independentNote: 'Événement indépendant organisé dans le cadre du Festival',
    dates: `${days[0] ? parts(days[0].date).d : 25}–${parts(days[days.length - 1].date).d} ${MONTHS_FR[parts(days[0].date).m]} ${parts(days[0].date).y}`,
  },
  site: 'learning-planet.org',
};
