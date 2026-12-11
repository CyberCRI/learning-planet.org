// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { show } from './src/config.ts';
import { LEGACY_REDIRECTS } from './src/data/legacyRedirects.ts';

// Production site URL — used for local builds. In CI, GitHub's Pages workflow
// overrides both site and base via CLI flags (astro build --site <pages origin>
// --base <base_path>), so this stays in sync with the Pages custom-domain
// setting automatically. The custom domain is LIVE at the apex (2026-07):
// https://learning-planet.org/ (www + github.io redirect to it), base "/".
const SITE = 'https://learning-planet.org';

// Held routes are noindexed while their flag is OFF — keep them out of the
// sitemap too, so search engines aren't pointed at "to be announced" pages.
const heldRoutes = [];
if (!show.programme) heldRoutes.push('programme', 'event');
if (!show.speakers) heldRoutes.push('speakers', 'speaker');
if (!show.partners) heldRoutes.push('partners');
// partner kit — shared by direct link, noindexed
heldRoutes.push('kit');
// hidden French page — shared by direct link, noindexed
heldRoutes.push('festival-de-lapprendre');
// There is no French Programme page: /fr/programme/ only redirects to the
// English page (src/pages/fr/programme/index.astro). Keep it out of the sitemap.
heldRoutes.push('fr/programme');
const heldRe = heldRoutes.length
  ? new RegExp(`/(?:fr/)?(?:${heldRoutes.join('|')})(?:/|$)`)
  : null;

// Meta-refresh stubs for moved/dropped WordPress URLs (src/pages/[...legacy].astro)
// are noindexed and must never appear in the sitemap.
const legacyRe = new RegExp(`^/(?:${Object.keys(LEGACY_REDIRECTS).join('|')})/?$`);

// https://astro.build/config
export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'ignore',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'fr'],
    routing: {
      prefixDefaultLocale: false, // EN at /, FR at /fr/
      redirectToDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        if (legacyRe.test(pathname)) return false;
        // French site off: the French pages that remain are noindexed, the rest are redirects.
        if (!show.frenchSite && /^\/fr(?:\/|$)/.test(pathname)) return false;
        return heldRe ? !heldRe.test(pathname) : true;
      },
      ...(show.frenchSite ? { i18n: { defaultLocale: 'en', locales: { en: 'en', fr: 'fr' } } } : {}),
    }),
  ],
  image: {
    // allow optimizing the brand SVGs/PNGs in src/assets via astro:assets
    responsiveStyles: true,
  },
});
