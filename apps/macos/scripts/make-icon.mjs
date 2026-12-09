// Builds src-tauri/icons/source.png (1024x1024) from the web favicon SVG, on the macOS icon grid:
// a rounded square (squircle-like, corner radius 22.5% as in Apple's template) of 824px, centred,
// with the soft drop shadow macOS app icons carry; the rest is transparent. `pnpm icon` then runs
// `tauri icon` on it. sharp comes along with Next.js (a dependency of apps/web), so it is resolved from there.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.join(here, '..', '..', 'web');
const nextRequire = createRequire(createRequire(path.join(web, 'package.json')).resolve('next/package.json'));
const sharp = nextRequire('sharp');

const SIZE = 1024;
const BODY = 824;
const OFFSET = (SIZE - BODY) / 2;
const RADIUS = 0.225 * 60; // in the favicon's 60-unit grid
const out = path.join(here, '..', 'src-tauri', 'icons', 'source.png');

// The favicon is the plume on a flat #F8DAF1 square: round that square, keep everything else as drawn.
const svg = readFileSync(path.join(web, 'src', 'app', 'icon.svg'), 'utf8').replace(
  '<rect width="60" height="60" fill="#F8DAF1"/>',
  `<rect width="60" height="60" rx="${RADIUS}" fill="#F8DAF1"/>`,
);
if (!svg.includes(`rx="${RADIUS}"`)) throw new Error('icon.svg background rect not found');

const body = await sharp(Buffer.from(svg), { density: (72 * BODY) / 60 }).resize(BODY, BODY).png().toBuffer();
const r = (RADIUS / 60) * BODY;
const shadow = await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}"><rect x="${OFFSET}" y="${OFFSET + 12}" width="${BODY}" height="${BODY}" rx="${r}" fill="rgba(0,0,0,0.28)"/></svg>`,
  ),
)
  .blur(14)
  .png()
  .toBuffer();
await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([
    { input: shadow, left: 0, top: 0 },
    { input: body, left: OFFSET, top: OFFSET },
  ])
  .png()
  .toFile(out);
console.log(`icon written to ${out}`);
