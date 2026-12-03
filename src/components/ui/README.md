# Design E foundation

Shared pieces for every page. Use these before writing page CSS.

## Tokens (global.css)

Colour: `--paper`, `--paper-2`, `--ink`, `--ink-soft`, `--ground` (cream), `--line-strong`, `--c-green`, `--c-blue`, `--c-lilac`, `--c-coral`, `--c-yellow`.
Type: `--font-display` (Archivo Narrow 600/700), body Roboto, `--fs-300` to `--fs-900`. Space: `--sp-1` to `--sp-7`. Easing: `--ease`.

## Utility classes (global.css, prefix `x-`)

- `.x-wrap`: 1440px column with the page inline padding. `<div class="x-wrap">`
- `.x-eyebrow`: small uppercase letter-spaced label. `<p class="x-eyebrow">`
- `.x-btn`, `.x-btn-yellow`: square ink button (yellow variant for ink grounds). `<a class="x-btn" href>Text <span aria-hidden="true">→</span></a>`
- `.x-link`: underlined uppercase link. `<a class="x-link" href>Text <span aria-hidden="true">→</span></a>`
- `.x-bar`, `.x-bar-10`: five-colour hard-stop bar; override with `style="--bar: var(--c-coral) 0 50%, var(--c-blue) 50% 100%"`. `<div class="x-bar x-bar-10" aria-hidden="true"></div>`
- `.x-reveal`, `.x-reveal-tall`: scroll-driven clip-path rise (tall for long blocks). `<div class="x-wrap x-reveal">`
- `.x-rule`: 1px ink hairline. `<hr class="x-rule" />`
- `.x-band`: cream section. `<section class="x-band">`
- `.x-ink`: ink section with paper text (eyebrow and buttons adapt). `<section class="x-ink">`

## Components (src/components/ui)

- `PageHead`: cream band with eyebrow, giant h1, intro, hairline. Default slot = aside at the right, slot `below` = content under the hairline. `size` is `xl` (default), `lg` or `md`; use `lg` or `md` for long titles.
  `<PageHead eyebrow={t('x.eyebrow')} title={t('x.title')} intro={t('x.intro')} size="lg"><p slot="below">...</p></PageHead>`
  Note: the aside goes in the default slot (no `slot` attribute).
- `SectionHead`: eyebrow + uppercase heading. `<SectionHead eyebrow="..." title="..." id="par" level={2} />`
- `LogoGrid`: hairline logo grid. `<LogoGrid logos={[{ src, name, width, height, href? }]} />`
- `RegisterBand`: closing ink block with the yellow programme button. `<RegisterBand locale={locale} />`

## Rules

- One `h1` per page. `PageHead` renders it; do not add another.
- Build every internal link with `localizedPath()` (i18n/utils) and every asset URL with `withBase()` (lib/paths). Never hard-code `/` or the deploy base.
- No hard-coded English in components. Add keys to `en.json` and `fr.json`, read them with `useTranslations(locale)`.
- Motion only inside `@media (prefers-reduced-motion: no-preference)`. The `x-reveal` classes already follow this.
- Every interactive element has a visible focus style: 3px ink outline (paper outline on ink grounds).
- Never write "LPF" in visible copy. Write "Learning Planet Festival", with spaces.
- Do not edit the `e-*`, `rd-*` and `rp-*` rules in the homepage and programme components.
