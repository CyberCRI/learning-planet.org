/**
 * Build the Festival de l'Apprendre logos used by src/pages/fr/festival-de-lapprendre.
 *
 * Sources (read-only, never written):
 *   /Users/criuser/Downloads/Logo_FdA_villes_BLACK/LPF_Villes_FDA_<CITY>_NOIR.png  (black text, light grounds)
 *   /Users/criuser/Downloads/Logo_FdA_villes_WHITE/LPF_Villes_FDA_<CITY>_BLANC.png (white text, dark grounds)
 *
 * What it does: for BREST, LYON, NOUVELLE-AQUITAINE and SAINT-ETIENNE, trims the
 * transparent margins (bounding box of non-transparent pixels, 2.5% even padding)
 * and writes src/assets/festival-apprendre/<city>-<black|white>.png.
 * It also derives the generic logo (no city): no generic file exists in
 * _sources/ or src/assets/brand/, so it crops the BREST logo above the city pill
 * (wordmark + "DE L'APPRENDRE") -> festival-apprendre-<black|white>.png.
 *
 * Run: node scripts/build-fda-logos.mjs
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const SRC = '/Users/criuser/Downloads';
const OUT = new URL('../src/assets/festival-apprendre/', import.meta.url).pathname;
const CITIES = { brest: 'BREST', lyon: 'LYON', 'nouvelle-aquitaine': 'NOUVELLE-AQUITAINE', 'saint-etienne': 'SAINT-ETIENNE' };
const VARIANTS = { black: ['BLACK', 'NOIR'], white: ['WHITE', 'BLANC'] };
const PAD = 0.025;

mkdirSync(OUT, { recursive: true });

/** Bounding box of pixels with alpha > 8, optionally limited to rows < maxRow. */
async function bbox(buf, maxRow) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < Math.min(height, maxRow ?? height); y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

/** Find the first fully transparent row band after the "DE L'APPRENDRE" text, i.e. the gap above the pill. */
async function gapAbovePill(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const rowHas = (y) => { for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 8) return true; return false; };
  // walk down: wordmark block, gap, text block, gap, pill. Return the start of the second gap.
  let gaps = 0, y = 0, inInk = false;
  for (; y < height; y++) {
    const has = rowHas(y);
    if (inInk && !has) { gaps++; if (gaps === 2) return y; }
    inInk = has;
  }
  throw new Error('pill gap not found');
}

async function trimTo(buf, box, file) {
  const pad = Math.round(Math.max(box.width, box.height) * PAD);
  await sharp(buf)
    .extract(box)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(OUT + file);
  console.log(file, box.width + 2 * pad, 'x', box.height + 2 * pad);
}

for (const [slug, tag] of Object.entries(CITIES)) {
  for (const [variant, [dir, suffix]] of Object.entries(VARIANTS)) {
    const buf = await sharp(`${SRC}/Logo_FdA_villes_${dir}/LPF_Villes_FDA_${tag}_${suffix}.png`).toBuffer();
    await trimTo(buf, await bbox(buf), `${slug}-${variant}.png`);
    if (slug === 'brest') {
      const cut = await gapAbovePill(buf);
      await trimTo(buf, await bbox(buf, cut), `festival-apprendre-${variant}.png`);
    }
  }
}
