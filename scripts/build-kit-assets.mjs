/**
 * Builds the partner communication kit assets (run once: node scripts/build-kit-assets.mjs).
 * Reads posters/, the LPF Solo logos and (separately, with ffmpeg) the teaser;
 * writes public/kit/** (incl. 900px WebP previews of posters) and src/data/kit-assets.json.
 * Uses sharp only.
 *
 * The profile-photo ring overlay and the post-image wordmark are built by a third script,
 * node scripts/build-kit-ring.mjs (independent of this one).
 *
 * The two ffmpeg commands (run from the repo root) that made the film files:
 *
 *   ffmpeg -i teaser/out/lpf27-teaser-h-count-in-ai-credit-blue-unesco.mp4 -c:v libx264 -crf 28 -preset slow \
 *     -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart \
 *     public/kit/film/learning-planet-festival-2027-teaser.mp4
 *   ffmpeg -ss 22.5 -i public/kit/film/learning-planet-festival-2027-teaser.mp4 \
 *     -frames:v 1 -q:v 3 public/kit/film/teaser-poster.jpg
 *
 * (CRF 24 gave 14.4 MB, over the 10 MB target, so CRF 28 was used: 7.4 MB.
 * The film step is not part of this script; the poster frame at 22.5 s shows the title and dates.)
 *
 * Logo names: FF is the full-colour mark with a white "Learning Planet" line (for dark
 * backgrounds); FC is all white (for dark or coloured backgrounds); COULEUR is colour with a
 * black line (for light backgrounds); NOIR is all black.
 */
import sharp from 'sharp';
import { mkdir, copyFile, stat, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'public/kit');
const LOGO_SRC = path.join(root, '_sources/LearningPlanet Festival - visual assets/LPF Solo');
const logoMap = {
  'LOGO_RVB_LPF_COULEUR.png': 'learning-planet-festival-logo-colour.png',
  'LOGO_RVB_LPF_NOIR.png': 'learning-planet-festival-logo-black.png',
  'LOGO_RVB_LPF_FF.png': 'learning-planet-festival-logo-colour-for-dark-backgrounds.png',
  'LOGO_RVB_LPF_FC.png': 'learning-planet-festival-logo-white.png',
};

for (const d of ['posters', 'previews', 'logos', 'film']) await mkdir(path.join(out, d), { recursive: true });

const manifest = { posters: [], logos: [], film: [] };
const info = async (rel, file) => {
  const m = await sharp(file).metadata();
  return { file: rel, width: m.width, height: m.height, bytes: (await stat(file)).size };
};

const posterDir = path.join(root, 'posters');
const posters = (await readdir(posterDir)).filter((f) => f.endsWith('.png')).sort();
for (const f of posters) {
  const dest = path.join(out, 'posters', f);
  await copyFile(path.join(posterDir, f), dest);
  await sharp(dest).resize({ width: 900 }).webp({ quality: 80 }).toFile(path.join(out, 'previews', f.replace(/\.png$/, '.webp')));
  manifest.posters.push({ ...(await info(`kit/posters/${f}`, dest)), preview: `kit/previews/${f.replace(/\.png$/, '.webp')}` });
}

for (const [src, name] of Object.entries(logoMap)) {
  const dest = path.join(out, 'logos', name);
  await copyFile(path.join(LOGO_SRC, src), dest);
  const prev = name.replace(/\.png$/, '.webp');
  await sharp(dest).resize({ width: 600 }).webp({ quality: 85 }).toFile(path.join(out, 'logos', prev));
  manifest.logos.push({ ...(await info(`kit/logos/${name}`, dest)), preview: `kit/logos/${prev}` });
}

for (const f of ['learning-planet-festival-2027-teaser.mp4', 'teaser-poster.jpg']) {
  const p = path.join(out, 'film', f);
  try {
    const s = await stat(p);
    const m = f.endsWith('.jpg') ? await sharp(p).metadata() : { width: 1920, height: 1080 };
    manifest.film.push({ file: `kit/film/${f}`, width: m.width, height: m.height, bytes: s.size });
  } catch { console.warn('missing (make it with ffmpeg first):', f); }
}

await writeFile(path.join(root, 'src/data/kit-assets.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('kit assets written:', manifest.posters.length, 'posters,', manifest.logos.length, 'logos,', manifest.film.length, 'film files');
