import type { Locale } from '~/i18n/utils';
import { localizedPath, locales } from '~/i18n/utils';
import { show } from '~/config';

export type SeoProps = {
  title: string;
  description: string;
  /** bare path without locale prefix, e.g. "who-we-are" or "" for home */
  path?: string;
  locale: Locale;
  /** absolute URL, or an imported-asset src (already base-prefixed) — never a bare root-absolute path */
  image?: string;
  noindex?: boolean;
};

const og: Record<Locale, string> = { en: 'en_GB', fr: 'fr_FR' };

/** Build the data a <head> needs: canonical, hreflang alternates, og locale. */
export function buildSeo(props: SeoProps, site: URL | undefined) {
  const origin = site?.origin ?? '';
  const bare = (props.path ?? '').replace(/^\/+/, '');
  const canonical = origin + localizedPath(bare, props.locale);

  // hreflang alternates only while the site exists in both languages (show.frenchSite)
  const alternates: { hreflang: string; href: string }[] = [];
  if (show.frenchSite) {
    for (const l of locales) alternates.push({ hreflang: l as string, href: origin + localizedPath(bare, l) });
    // x-default points at the default-locale URL
    alternates.push({ hreflang: 'x-default', href: origin + localizedPath(bare, 'en') });
  }

  return {
    canonical,
    alternates,
    ogLocale: og[props.locale],
    ogLocaleAlternate: show.frenchSite ? og[props.locale === 'en' ? 'fr' : 'en'] : undefined,
  };
}
