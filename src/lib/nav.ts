import { show } from '~/config';

export type NavItem = {
  key: string;
  /** Optional shorter label, shown in the header below 960px (see SiteHeader.astro). */
  shortKey?: string;
  /** route path to localize, e.g. "who-we-are" or "" for home */
  path: string;
  /** optional in-page anchor appended after the localized path */
  anchor?: string;
  flag?: keyof typeof show;
  /** The page exists in English only: every locale links to the English URL. */
  englishOnly?: boolean;
};

/** Primary nav. Held items (with a flag) only appear when their flag is on. */
const ALL_NAV: NavItem[] = [
  { key: 'nav.whoWeAre', path: 'who-we-are' },
  { key: 'nav.programme', path: 'programme', flag: 'programme', englishOnly: true },
  { key: 'nav.speakers', path: 'speakers', flag: 'speakers' },
  { key: 'nav.replays', path: 'replays' },
  { key: 'nav.partners', path: 'partners', flag: 'partners' },
  { key: 'nav.kit', shortKey: 'nav.kitShort', path: 'kit', englishOnly: true },
];

export function visibleNav(): NavItem[] {
  return ALL_NAV.filter((item) => !item.flag || show[item.flag]);
}
