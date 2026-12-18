/**
 * Builds the poster files of the Festival de l'Apprendre organisers' kit (/fr/festival-de-lapprendre/kit/).
 * Run: node scripts/build-fda-kit-assets.mjs
 *
 * Reads posters/fda/*.png (local-only renders, not committed):
 *   - four formats from `node scripts/generate-posters.mjs --brand fda`;
 *   - the 4:5 one from the Remotion project: in teaser/, run
 *     `./node_modules/.bin/remotion still Poster45Fda out/festival-de-lapprendre-2027-affiche-portrait-4x5.png`
 *     and copy the file to posters/fda/.
 * Writes public/kit/fda/posters/ (the downloads), public/kit/fda/previews/ (900 px WebP) and
 * src/data/fda-kit-assets.json (sizes, read by src/data/festivalApprendre.ts). Uses sharp only.
 * The international kit has its own script (build-kit-assets.mjs); this one does not touch its files.
 */
import sharp from 'sharp';
import { mkdir, copyFile, stat, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = path.join(root, 'posters/fda');
const out = path.join(root, 'public/kit/fda');
for (const d of ['posters', 'previews']) await mkdir(path.join(out, d), { recursive: true });

const manifest = { posters: [] };
for (const f of (await readdir(src)).filter((n) => n.endsWith('.png')).sort()) {
  const dest = path.join(out, 'posters', f);
  await copyFile(path.join(src, f), dest);
  const preview = f.replace(/\.png$/, '.webp');
  await sharp(dest).resize({ width: 900 }).webp({ quality: 80 }).toFile(path.join(out, 'previews', preview));
  const m = await sharp(dest).metadata();
  manifest.posters.push({
    file: `kit/fda/posters/${f}`,
    width: m.width,
    height: m.height,
    bytes: (await stat(dest)).size,
    preview: `kit/fda/previews/${preview}`,
  });
}

await writeFile(path.join(root, 'src/data/fda-kit-assets.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('Festival de l’Apprendre kit assets written:', manifest.posters.length, 'posters');
