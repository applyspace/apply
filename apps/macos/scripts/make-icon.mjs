// Builds src-tauri/icons/source.png (1024x1024) from the web favicon SVG, on the macOS icon grid:
// the rounded square fills 824px, the rest is transparent. `pnpm icon` then runs `tauri icon` on it.
// sharp comes along with Next.js (a dependency of apps/web), so it is resolved from there.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.join(here, '..', '..', 'web');
const nextRequire = createRequire(createRequire(path.join(web, 'package.json')).resolve('next/package.json'));
const sharp = nextRequire('sharp');

const BODY = 824;
const OFFSET = (1024 - BODY) / 2;
const out = path.join(here, '..', 'src-tauri', 'icons', 'source.png');

const body = await sharp(path.join(web, 'src', 'app', 'icon.svg'), { density: (72 * BODY) / 512 })
  .resize(BODY, BODY)
  .png()
  .toBuffer();
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: body, left: OFFSET, top: OFFSET }])
  .png()
  .toFile(out);
console.log(`icon written to ${out}`);
