#!/usr/bin/env node
/**
 * build-favicons.mjs
 *
 * Makes the site's icon set from the official festival favicon, screen
 * version (LPF_FAVICON_RVB_couleur.png), kept at public/LPF_FAVICON.png.
 * Do not use the CMJN export here: its colours are duller on screens.
 *
 *   public/favicon.png           128 px, transparent  (browser tabs)
 *   public/apple-touch-icon.png  180 px, paper ground (iOS fills transparency with black)
 *   public/icon-192.png          192 px, transparent  (web manifest)
 *   public/icon-512.png          512 px, transparent  (web manifest)
 *
 * Usage: node scripts/build-favicons.mjs
 */
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const PUBLIC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const MASTER = path.join(PUBLIC, 'LPF_FAVICON.png');
const PAPER = '#fbfaf7';

const resized = (size) => sharp(MASTER).resize(size, size, { kernel: 'lanczos3' });

await resized(128).png({ compressionLevel: 9 }).toFile(path.join(PUBLIC, 'favicon.png'));
await resized(192).png({ compressionLevel: 9 }).toFile(path.join(PUBLIC, 'icon-192.png'));
await resized(512).png({ compressionLevel: 9 }).toFile(path.join(PUBLIC, 'icon-512.png'));

// iOS home-screen icon: opaque paper ground, the disc at 86% of the tile.
const disc = await resized(156).png().toBuffer();
await sharp({ create: { width: 180, height: 180, channels: 4, background: PAPER } })
  .composite([{ input: disc, gravity: 'centre' }])
  .flatten({ background: PAPER })
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUBLIC, 'apple-touch-icon.png'));

console.log('favicons written to public/');
