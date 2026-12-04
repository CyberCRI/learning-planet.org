/**
 * Builds the static files behind the kit's profile-photo and post-image generators
 * (run once, from the repo root: node scripts/build-kit-ring.mjs). Uses sharp only.
 *
 * Writes:
 *   public/kit/ring/learning-planet-festival-2027-ring-overlay.png   1000 x 1000, for people who use their own editor
 *   public/kit/card/wordmark.png                                     the colour wordmark trimmed to its ink, drawn on the post image
 *
 * Ring geometry, in % of the avatar diameter D (1000 px here). It must match
 * src/scripts/kit-generator.ts, which draws the same ring on a canvas:
 *   ring      5 equal solid segments, 72 deg each, hard stops, from 12 o'clock, clockwise:
 *             green, blue, lilac, coral, yellow. Thickness 8% (r 42..50). Outer edge = D.
 *   gap       paper, 2% (r 40..42).
 *   photo     circle of diameter 80% (r 40): transparent in this overlay.
 *   icon      festival icon disc, diameter 26%, with a 2% paper outline (outer r 15),
 *             centred at 45 deg below horizontal on the right, so its outline touches
 *             the circle D from inside: centre distance = 50 - 15 = 35.
 *   corners   outside the circle D: transparent here, paper in the generator.
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const D = 1000;
const C = D / 2;
const PAPER = '#fbfaf7';
const COLOURS = ['#00dba7', '#6cd5ff', '#d6a2ff', '#ff9473', '#ffcc00'];
const R_OUT = 0.5 * D;
const R_IN = 0.42 * D;
const R_PHOTO = 0.4 * D;
const R_ICON = 0.13 * D;
const R_ICON_OUTLINE = 0.15 * D;
const ICON_DIST = R_OUT - R_ICON_OUTLINE;
const ix = C + ICON_DIST * Math.SQRT1_2;
const iy = ix;

const pt = (r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(C + r * Math.cos(a)).toFixed(3)} ${(C + r * Math.sin(a)).toFixed(3)}`;
};
// Each colour covers its start angle up to 360 deg; the next colour paints over it.
// Every seam is then one antialiased edge between two colours, never paper showing through.
const pies = COLOURS.map((c, i) => {
  if (i === 0) return `<circle cx="${C}" cy="${C}" r="${R_OUT}" fill="${c}"/>`;
  const a = i * 72;
  return `<path d="M${C} ${C} L${pt(R_OUT, a)} A${R_OUT} ${R_OUT} 0 ${360 - a > 180 ? 1 : 0} 1 ${pt(R_OUT, 360)} Z" fill="${c}"/>`;
}).join('');
const annulus = (ro, ri) =>
  `M${C - ro} ${C} a${ro} ${ro} 0 1 0 ${2 * ro} 0 a${ro} ${ro} 0 1 0 ${-2 * ro} 0 Z M${C - ri} ${C} a${ri} ${ri} 0 1 0 ${2 * ri} 0 a${ri} ${ri} 0 1 0 ${-2 * ri} 0 Z`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${D}" height="${D}" viewBox="0 0 ${D} ${D}">
<defs><clipPath id="ring"><path clip-rule="evenodd" d="${annulus(R_OUT, R_IN)}"/></clipPath></defs>
<g clip-path="url(#ring)">${pies}</g>
<path fill-rule="evenodd" fill="${PAPER}" d="${annulus(R_IN, R_PHOTO)}"/>
<circle cx="${ix}" cy="${iy}" r="${R_ICON_OUTLINE}" fill="${PAPER}"/>
</svg>`;

const icon = await sharp(path.join(root, 'public/LPF_FAVICON.png')).resize(Math.round(2 * R_ICON), Math.round(2 * R_ICON)).png().toBuffer();
await mkdir(path.join(root, 'public/kit/ring'), { recursive: true });
await sharp(Buffer.from(svg))
  .composite([{ input: icon, left: Math.round(ix - R_ICON), top: Math.round(iy - R_ICON) }])
  .png({ compressionLevel: 9 })
  .toFile(path.join(root, 'public/kit/ring/learning-planet-festival-2027-ring-overlay.png'));

await mkdir(path.join(root, 'public/kit/card'), { recursive: true });
await sharp(path.join(root, 'src/assets/brand/lpf-colour.png'))
  .extract({ left: 262, top: 253, width: 2413 - 262 + 1, height: 1047 - 253 + 1 }) // measured bounding box of the opaque pixels
  .resize({ width: 1200 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(root, 'public/kit/card/wordmark.png'));
console.log('ring overlay and wordmark written');
