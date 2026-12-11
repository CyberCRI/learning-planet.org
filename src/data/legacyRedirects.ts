/**
 * Old WordPress URLs (inventory: the legacy sitemaps in _sources/sitemaps/)
 * that moved or were dropped in the 2027 rebuild. Each entry becomes a static
 * meta-refresh page via src/pages/[...legacy].astro so indexed links keep
 * resolving — GitHub Pages has no server-side redirects.
 *
 * Old URLs whose path is unchanged (/replays, /partners, the legal pages,
 * /speakers, /programme) need no entry. The large speaker/event/organisation/
 * taxonomy trees (~15k URLs) are handled by the pattern redirector in
 * src/pages/404.astro instead of per-URL stubs.
 *
 * Keys are old paths without leading/trailing slash; values are new
 * root-absolute targets (made base-aware at render time).
 * Its only import is src/config.ts (plain TypeScript, explicit extension):
 * astro.config.mjs imports this file to exclude these paths from the sitemap.
 */
import { show } from '../config.ts';

/** French target: the French twin while the French site is on, the English page otherwise. */
const fr = (path: string) => (show.frenchSite ? `/fr${path}` : path);
/** The one French page about the regional festivals. */
const FDA = '/fr/festival-de-lapprendre/';

export const LEGACY_REDIRECTS: Record<string, string> = {
  // renamed page
  'who-are-we': '/who-we-are/',
  'fr/who-are-we': fr('/who-we-are/'),

  // past events → the replays archive
  'past-events': '/replays/',
  'fr/past-events': fr('/replays/'),

  // old home-instance slug → home
  'learning-planet-festival-3': '/',
  'fr/learning-planet-festival-3': fr('/'),

  // stay-informed was a homepage section; it now goes to the homepage
  'stay-informed': '/',
  'fr/stay-informed': fr('/'),

  // held section with no page on the new site yet
  calendar: '/',

  // FR regional "festival de l'apprendre" pages → the Festival de l'Apprendre page
  'festival-de-lapprendre': FDA,
  // No 'fr/festival-de-lapprendre' entry: a real page lives at that address
  // (src/pages/fr/festival-de-lapprendre/index.astro). A stub here would write the same file.
  'festival-de-lapprendre-brest': FDA,
  'fr/festival-de-lapprendre-brest': FDA,
  'festival-de-lapprendre-lyon-2': FDA,
  'fr/festival-de-lapprendre-lyon-2': FDA,
  'festival-de-lapprendre-nouvelle-aquitaine': FDA,
  'fr/festival-de-lapprendre-nouvelle-aquitaine': FDA,
  'festival-de-lapprendre-paris': FDA,
  'fr/festival-de-lapprendre-paris': FDA,
  'festival-de-lapprendre-saint-etienne': FDA,
  'fr/festival-de-lapprendre-saint-etienne': FDA,

  // dropped WordPress operational pages (no equivalent) → home
  'create-an-account': '/',
  'fr/create-an-account': fr('/'),
  'your-dashboard': '/',
  'fr/your-dashboard': fr('/'),
  'submit-your-event': '/',
  'fr/submit-your-event': fr('/'),
  'edit-an-event': '/',
  'fr/edit-an-event': fr('/'),
  'edit-a-speaker': '/',
  'fr/edit-a-speaker': fr('/'),
  'generate-your-design': '/',
  'fr/generate-your-design': fr('/'),
};
