/**
 * Feature flags — control nav links and section/route visibility.
 *
 * Guiding rule: build the complete structure, display only confirmed content.
 * To switch a held section on later: populate its content collection, then
 * flip its flag here to `true`. Nothing else needs to change.
 */
export const show = {
  themes: true, // the six 2027 themes — confirmed, displayed now
  programme: true, // Programme page (src/data/programme.ts) — live since December 2026
  speakers: false, // speakers collection — held
  partners: true, // partner directory — 507 orgs imported from learning-planet.org
  languageSwitch: false, // header "Français" link — held until FR translations are complete (FR pages still keep their "English" link back)
  frenchSite: false, // French version of the site — off since 11 December 2026: only FRENCH_PAGES exist in French, every other /fr/ address redirects to its English page
} as const;

/**
 * Pages that exist in French while `show.frenchSite` is false (bare paths, no locale prefix).
 * Every other /fr/ address is a redirect to the English page, links from French pages go to the
 * English pages, and these pages are noindexed and out of the sitemap.
 */
export const FRENCH_PAGES: readonly string[] = ['festival-de-lapprendre', 'festival-de-lapprendre/kit', 'privacy-policy', 'cookies-policy', 'legal-notice'];

/** French pages with no English twin: their "English" link goes to the English homepage. */
export const FRENCH_ONLY_PAGES: readonly string[] = ['festival-de-lapprendre', 'festival-de-lapprendre/kit'];

export type FeatureFlag = keyof typeof show;
