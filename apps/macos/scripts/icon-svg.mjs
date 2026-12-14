// The macOS app icon as an SVG (1024x1024, Apple's icon grid): the web favicon's plume on a flat
// #F8DAF1 tile of 824x824 at (100, 100). The tile has the macOS icon shape: corner radius 185.4 with
// Apple's continuous corner curve (TILE below; a rect with rx would draw plain circular arcs). The
// only light is a thin white highlight inside the edge (see RIM), plus the macOS icon drop shadow
// (black 30%, y 10, blur 10). The plume and the fill keep their exact colours.
const SIZE = 1024;
const S = 824 / 60; // the favicon is drawn on a 60-unit grid

const TILE =
  'M924 512L924 640.59C924 722.19 924 763 910.11 806.92C892.66 854.88 854.88 892.66 806.92 910.11' +
  'C763 924 722.19 924 640.59 924L383.41 924C301.81 924 261 924 217.08 910.11C169.12 892.66 131.34 854.88 113.89 806.92' +
  'C100 763 100 722.19 100 640.59L100 383.41C100 301.81 100 261 113.89 217.08C131.34 169.12 169.12 131.34 217.08 113.89' +
  'C261 100 301.81 100 383.41 100L640.59 100C722.19 100 763 100 806.92 113.89C854.88 131.34 892.66 169.12 910.11 217.08' +
  'C924 261 924 301.81 924 383.41Z';

// Edge highlight: a mask that is white at the tile edge and fades to black 17px inside (stacked
// strokes, half a pixel apart), filled with white whose opacity follows the TL-BR diagonal: strongest
// at the top left, then the bottom right, none at the other two corners. Tuned for a tile this light.
const RIM = 17;
const LIGHT = [
  [0, 0.96], [0.14, 0.9], [0.21, 0.78], [0.29, 0.56], [0.38, 0.12], [0.5, 0],
  [0.62, 0], [0.71, 0.18], [0.79, 0.62], [0.87, 0.81], [1, 0.91],
];

/** @param {string} favicon the content of apps/web/src/app/icon.svg */
export function iconSvg(favicon) {
  const d = favicon.match(/<path d="([^"]+)" fill="#3D012D"\/>/)?.[1];
  if (!d) throw new Error('plume path not found in icon.svg');
  const rim = Array.from({ length: RIM * 2 }, (_, i) => {
    const depth = RIM - i / 2;
    const g = Math.round(255 * Math.min(1, 1.5 * (1 - (depth - 0.25) / RIM)));
    return `<path d="${TILE}" fill="none" stroke="rgb(${g},${g},${g})" stroke-width="${2 * depth}"/>`;
  }).join('');
  const light = LIGHT.map(([o, a]) => `<stop offset="${o}" stop-color="#fff" stop-opacity="${a}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
<defs>
  <linearGradient id="light" x1="154" y1="154" x2="870" y2="870" gradientUnits="userSpaceOnUse">${light}</linearGradient>
  <mask id="rim" maskUnits="userSpaceOnUse" x="0" y="0" width="${SIZE}" height="${SIZE}"><rect width="${SIZE}" height="${SIZE}" fill="#000"/>${rim}</mask>
  <clipPath id="tile"><path d="${TILE}"/></clipPath>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="10" result="b"/><feOffset in="b" dy="10" result="o"/>
    <feFlood flood-color="#000" flood-opacity="0.3"/><feComposite in2="o" operator="in"/>
  </filter>
</defs>
<path d="${TILE}" fill="#000" filter="url(#shadow)"/>
<path d="${TILE}" fill="#F8DAF1"/>
<path transform="translate(100 100) scale(${S})" d="${d}" fill="#3D012D"/>
<g clip-path="url(#tile)"><rect width="${SIZE}" height="${SIZE}" fill="url(#light)" mask="url(#rim)"/></g>
</svg>
`;
}
