// Generates the animated SVGs used by the profile README.
// Usage: node scripts/generate.mjs   (writes assets/boot.svg and assets/statusbar.svg)
//
// GitHub renders README images as <img>, so the SVGs can't load web fonts or run
// scripts. Animation is pure SMIL and the font is embedded as a base64 subset.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const font = readFileSync(join(root, 'scripts/fonts/JetBrainsMono-subset.woff2')).toString('base64');
const fontFace = `<style>@font-face{font-family:'JBM';src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 800;}</style>`;
const MONO = `font-family="JBM, 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace"`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- palette: blue boot text, blue→pink name ----------
const P = { fg: '#8fd8ff', sh: '#3a1f5c', bg: '#050816', frame: '#1e2033', bezel: '#11121f', name: ['#4fc3ff', '#ff5fd2'] };

// 5×7 pixel font for the name
const PXF = {
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
};
function pxCells(word, cx, y0, s, gap) {
  const lw = 5 * s, total = word.length * lw + (word.length - 1) * gap, x0 = cx - total / 2, out = [];
  [...word].forEach((ch, li) => PXF[ch].forEach((row, r) => [...row].forEach((c, k) => {
    if (c === '#') out.push([x0 + li * (lw + gap) + k * s, y0 + r * s, li]);
  })));
  return out;
}
const appear = (t, inner) =>
  `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${t.toFixed(2)}s" fill="freeze"/>${inner}</g>`;

function boot() {
  const A = P.fg, W = 830, H = 400, X = 16, Y = 16, SW = 798, SH = 368;
  const line = (y, t, txt) =>
    appear(t, `<text x="48" y="${y}" xml:space="preserve" ${MONO} font-size="13" fill="${A}">${esc(txt)}</text>`);

  // memory test counter
  let mem = '';
  const steps = 12;
  for (let i = 1; i <= steps; i++) {
    const v = Math.round(65536 * i / steps), b = 0.5 + i * 0.07;
    mem += `<text x="168" y="74" ${MONO} font-size="13" fill="${A}" visibility="hidden">` +
      `<set attributeName="visibility" to="visible" begin="${b.toFixed(2)}s"/>` +
      (i < steps ? `<set attributeName="visibility" to="hidden" begin="${(b + 0.07).toFixed(2)}s"/>` : '') +
      `${v}K${i === steps ? ' OK' : ''}</text>`;
  }

  // pixel name, letter by letter
  const cells = pxCells('SHAMIR', 415, 118, 11, 16).map(([x, y, li]) =>
    `<g opacity="0"><set attributeName="opacity" to="1" begin="${(1.8 + li * 0.12).toFixed(2)}s" fill="freeze"/>` +
    `<rect x="${x + 3}" y="${y + 3}" width="11" height="11" fill="${P.sh}"/>` +
    `<rect x="${x}" y="${y}" width="10" height="10" fill="url(#name)"/></g>`).join('');

  const cursor = (x, y) =>
    `<rect x="${x}" y="${y}" width="9" height="14" fill="${A}"><animate attributeName="opacity" values="1;0" dur="1s" calcMode="discrete" repeatCount="indefinite"/></rect>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
<title id="t">Shamir OS boot screen</title>
<defs>
  ${fontFace}
  <linearGradient id="name" gradientUnits="userSpaceOnUse" x1="230" y1="0" x2="600" y2="0"><stop offset="0" stop-color="${P.name[0]}"/><stop offset="1" stop-color="${P.name[1]}"/></linearGradient>
  <pattern id="scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".38"/></pattern>
  <radialGradient id="vig" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient>
  <radialGradient id="bloom" cx=".5" cy=".45" r=".65"><stop offset="0" stop-color="${A}" stop-opacity=".12"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></radialGradient>
  <filter id="glow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <clipPath id="scr"><rect x="${X}" y="${Y}" width="${SW}" height="${SH}" rx="28"/></clipPath>
</defs>
<rect width="${W}" height="${H}" rx="10" fill="${P.frame}"/>
<rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="20" fill="${P.bezel}"/>
<g clip-path="url(#scr)">
  <rect x="${X}" y="${Y}" width="${SW}" height="${SH}" fill="${P.bg}"/>
  <rect x="${X}" y="${Y}" width="${SW}" height="${SH}" fill="url(#bloom)"/>
  <g filter="url(#glow)">
    ${line(52, 0.1, "GNU GRUB · Booting 'Shamir OS 26.12 (curious edition)'")}
    ${appear(0.4, `<text x="48" y="74" ${MONO} font-size="13" fill="${A}">Memory test:</text>`)}${mem}
    ${line(96, 1.4, 'Detecting interests ....... math ✓  ML ✓  CP ✓  science ✓')}
    ${cells}
    ${line(268, 2.8, '[  OK  ] Mounted /work/robotics-ai.')}
    ${line(290, 3.2, '[  OK  ] Started inkwell.service (C++20 / Qt 6).')}
    ${line(312, 3.6, '[ WAIT ] Starting oido.service (work in progress)...')}
    ${appear(4, `<text x="48" y="${H - 49}" ${MONO} font-size="13" fill="${A}">Reached target: always-learning.target</text><rect x="400" y="${H - 60}" width="340" height="12" fill="none" stroke="${A}" stroke-opacity=".5"/>`)}
    <rect x="400" y="${H - 60}" width="0" height="12" fill="url(#name)"><animate attributeName="width" values="0;120;150;300;340" keyTimes="0;.3;.5;.8;1" begin="4s" dur="2.2s" fill="freeze"/></rect>
    ${appear(6.3, `<text x="48" y="${H - 26}" ${MONO} font-size="13" fill="${A}">shamir@umss:~$</text>${cursor(166, H - 37)}`)}
  </g>
  <rect x="${X}" y="${Y}" width="${SW}" height="${SH}" fill="url(#scan)"/>
  <rect x="${X}" y="${Y}" width="${SW}" height="${SH}" fill="url(#vig)"/>
  <rect x="${X}" y="${Y}" width="${SW}" height="50" fill="${A}" opacity=".035"><animate attributeName="y" values="${Y - 50};${Y + SH}" dur="6s" repeatCount="indefinite"/></rect>
</g>
<circle cx="${W - 34}" cy="${H - 10}" r="2.5" fill="${P.name[1]}"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></circle>
</svg>
`;
}

function statusbar() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 26" width="830" height="26" role="img" aria-labelledby="t">
<title id="t">tmux status bar: robotics-ai, posecam, inkwell, oido, umss</title>
<defs>${fontFace}
  <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${P.name[0]}"/><stop offset="1" stop-color="${P.name[1]}"/></linearGradient>
</defs>
<rect width="830" height="26" rx="4" fill="url(#bar)"/>
<g ${MONO} font-size="12" fill="#0a0b1a">
  <text x="10" y="17" xml:space="preserve">[shamir] <tspan font-weight="700">0:robotics-ai*</tspan>  1:posecam  2:inkwell  3:oido-  4:umss</text>
  <text x="820" y="17" text-anchor="end">"always learning"</text>
</g>
</svg>
`;
}

writeFileSync(join(root, 'assets/boot.svg'), boot());
writeFileSync(join(root, 'assets/statusbar.svg'), statusbar());
console.log('wrote assets/boot.svg, assets/statusbar.svg');
