// Builds src-tauri/icons/source.png (1024x1024) from the web favicon SVG, on the macOS icon grid
// (see icon-svg.mjs for the tile, its light and its shadow). `pnpm icon` then runs `tauri icon` on it.
// sharp comes along with Next.js (a dependency of apps/web), so it is resolved from there.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { iconSvg } from './icon-svg.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.join(here, '..', '..', 'web');
const nextRequire = createRequire(createRequire(path.join(web, 'package.json')).resolve('next/package.json'));
const sharp = nextRequire('sharp');

const out = path.join(here, '..', 'src-tauri', 'icons', 'source.png');
const svg = iconSvg(readFileSync(path.join(web, 'src', 'app', 'icon.svg'), 'utf8'));
await sharp(Buffer.from(svg)).png().toFile(out);
console.log(`icon written to ${out}`);
