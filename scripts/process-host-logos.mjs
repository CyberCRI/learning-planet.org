// Host logos for the Programme page.
//
// Reads the originals (never modified), trims the empty margin, resizes to a
// fixed height and writes WebP copies to public/partners/hosts/<slug>.webp.
// Prints the width/height to paste into src/data/organisations.ts.
//
// Run with: node scripts/process-host-logos.mjs
//
// To add a logo: put the original in SRC_DIR, add a line to FILES, run the
// script, then add the organisation (or its `logo`) in organisations.ts.

import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = resolve(root, '_sources/Save the date partner logos');
const OUT_DIR = resolve(root, 'public/partners/hosts');

/** Rendered at 30px high; 96px keeps it sharp on 3x screens. */
const HEIGHT = 96;

/**
 * slug → original file name: the organisations that host a session, and the
 * other LPF 2027 partners shown on the homepage.
 */
const FILES = {
  'beyond-education': 'Beyond Education.png',
  'brookings-institution': 'Brookings Institution.png',
  cambridge: 'Cambridge University Press & Assessment.jpg',
  'climate-kic': 'Climate KIC.png',
  'club-of-rome': 'Club of Rome.png',
  'deeply-human': 'Deeply Human.png',
  'dream-a-dream': 'Dream a Dream.png',
  'family-enterprise-foundation': 'Family Enterprise Foundation.png',
  'global-student-forum': 'Global Student Forum.png',
  hundred: 'HundrED.png',
  ifrc: 'IFRC.png',
  'international-baccalaureate': 'International Baccalaureate (in cooperation with).png',
  'ja-worldwide': 'JA Worldwide.png',
  janai: 'JanAI.png',
  'learning-planet-institute': 'Learning Planet Institute.png',
  'loveforce-foundation': 'LoveForce Foundation.png',
  'million-peacemakers': 'Million Peacemakers.png',
  oecd: 'OECD.png',
  'pass-kindness-forward': 'Pass Kindness Forward.png',
  'salzburg-global': 'Salzburg Global.png',
  'teach-for-all': 'Teach For All.gif',
  'un-youth-office': 'UN Youth Office.png',
  unesco: 'UNESCO.jpg',
  unu: 'UNU.png',
  'world-scouting': 'World Scouting.png',
  'world-ymca': 'World YMCA.png',
};

mkdirSync(OUT_DIR, { recursive: true });

for (const [slug, file] of Object.entries(FILES)) {
  const trimmed = await sharp(resolve(SRC_DIR, file)).trim().toBuffer();
  const info = await sharp(trimmed)
    .resize({ height: HEIGHT, withoutEnlargement: true })
    .webp({ quality: 90 })
    .toFile(resolve(OUT_DIR, `${slug}.webp`));
  console.log(`${slug}: { src: 'partners/hosts/${slug}.webp', width: ${info.width}, height: ${info.height} },`);
}
