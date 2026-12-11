import en from './en.json';
import fr from './fr.json';
import { withBase, stripBase } from '~/lib/paths';
import { show, FRENCH_PAGES, FRENCH_ONLY_PAGES } from '~/config';

export const locales = ['en', 'fr'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

const dictionaries: Record<Locale, Record<string, unknown>> = { en, fr };

/** Read a dotted key (e.g. "nav.whoWeAre") from a nested dictionary. */
function lookup(dict: Record<string, unknown>, key: string): string | undefined {
  const value = key.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && part in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, dict);
  return typeof value === 'string' ? value : undefined;
}

/**
 * Translation helper. Returns t(key, vars?) bound to a locale.
 * Falls back to the default locale (EN) when a key is missing — so /fr/
 * routes render cleanly even while fr.json is only partially translated.
 */
export function useTranslations(locale: Locale) {
  return function t(key: string, vars?: Record<string, string | number>): string {
    let str = lookup(dictionaries[locale], key) ?? lookup(dictionaries[defaultLocale], key) ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      }
    }
    return str;
  };
}

/** Pull the locale out of a URL pathname (base-tolerant). */
export function getLocaleFromPath(pathname: string): Locale {
  const seg = stripBase(pathname).split('/').filter(Boolean)[0];
  return (locales as readonly string[]).includes(seg) ? (seg as Locale) : defaultLocale;
}

/** True when the page at this bare path is available in French (see FRENCH_PAGES in src/config.ts). */
export function existsInFrench(path: string): boolean {
  const clean = path.replace(/^\/+|\/+$/g, '');
  return show.frenchSite || FRENCH_PAGES.includes(clean);
}

/**
 * Build a locale- and base-aware href. EN has no prefix (prefixDefaultLocale:
 * false); FR is prefixed with /fr. Emits trailing-slash URLs to match the
 * build.format 'directory' output, so GitHub Pages serves them without a
 * 301 hop and canonicals match the sitemap.
 * A page with no French version (see existsInFrench) is linked at its English
 * address, also from French pages.
 */
export function localizedPath(path: string, locale: Locale): string {
  const clean = path.replace(/^\/+|\/+$/g, '');
  const effective: Locale = locale === 'fr' && !existsInFrench(clean) ? defaultLocale : locale;
  const prefix = effective === defaultLocale ? '' : effective;
  const joined = [prefix, clean].filter(Boolean).join('/');
  return withBase(joined ? `${joined}/` : '');
}

/**
 * Map the current path (may include the deploy base) to its equivalent in the other locale (for the switcher).
 * A French page with no English twin (FRENCH_ONLY_PAGES) sends the switch to the English homepage.
 */
export function alternatePath(pathname: string, target: Locale): string {
  const segments = stripBase(pathname).split('/').filter(Boolean);
  if ((locales as readonly string[]).includes(segments[0])) segments.shift();
  const bare = segments.join('/');
  if (target === 'en' && FRENCH_ONLY_PAGES.includes(bare)) return localizedPath('', 'en');
  return localizedPath(bare, target);
}

/** The opposite locale, for a two-language switcher. */
export function otherLocale(locale: Locale): Locale {
  return locale === 'en' ? 'fr' : 'en';
}
