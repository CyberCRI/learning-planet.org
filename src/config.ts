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
} as const;

export type FeatureFlag = keyof typeof show;
