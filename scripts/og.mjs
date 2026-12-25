// Draws the social preview images from the projects' own screenshots.
// Usage: node scripts/og.mjs   (after scripts/posters.mjs, which makes the home image's model)
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve('.');
const file = (path) => pathToFileURL(resolve(root, path)).href;
const cards = [
  { name: 'home', label: 'Engineering Science · Simon Fraser University', title: 'Taisiia Mamenko', line: 'Engineering beyond the screen. Simulation, developer infrastructure and tested software.', image: 'public/posters/forge.webp', contain: true },
  { name: 'lab', label: 'The Engineering Lab', title: 'Three benches. Nothing staged.', line: 'A recorded fault in a simulated forging cell, a CI run history and a pump’s operating point.', image: 'public/posters/aero.webp', contain: true },
  { name: 'forge', label: 'Case study · Simulation and 3D', title: 'FORGE', line: 'A forging cell that runs on physics. Break one machine and watch the fault travel through the others.', image: 'src/assets/img/forge-overview.webp' },
  { name: 'aero', label: 'Case study · Computational fluid dynamics', title: 'AERO', line: 'A lattice Boltzmann flow solver checked against exact solutions and published benchmarks.', image: 'src/assets/img/aero-wake.webp', wide: true },
  { name: 'buildscope', label: 'Case study · Developer infrastructure', title: 'BuildScope', line: 'A CI runner for your own machine that finds the commit that broke the build.', image: 'src/assets/img/buildscope-dashboard.webp' },
  { name: 'construction-dashboard', label: 'Case study · Desktop analytics', title: 'Construction Dashboard', line: 'A Qt6 desktop app that shows budget overruns and overdue work at a glance.', image: 'src/assets/img/construction-overview.webp' },
  { name: 'data-platform', label: 'Case study · Backend and operations', title: 'Data Platform', line: 'A Flask and PostgreSQL API deployed like a production service, plus a log analyzer.', image: 'src/assets/img/platform-traffic.webp' },
  { name: 'stair-robot', label: 'Case study · Robotics', title: 'Stair-Climbing Robot', line: 'A Raspberry Pi robot our ENSC 100 team built to climb stairs.', image: 'src/assets/img/stair-robot-poster.jpg' },
  { name: 'virus-exe', label: 'Case study · Card game', title: 'Virus.exe', line: 'A two-player strategy card game in C++ where each suit attacks one part of a computer.', image: 'src/assets/img/virus-turn.webp' },
];

const html = (card) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Serif;src:url("${file('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2')}")}
@font-face{font-family:Sans;src:url("${file('node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wdth-normal.woff2')}");font-weight:400 700;font-stretch:75% 100%}
@font-face{font-family:Mono;src:url("${file('node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2')}");font-weight:100 800}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;color:#f6f3ec;font-family:Sans;display:grid;grid-template-columns:560px 1fr;overflow:hidden;
background:radial-gradient(50% 60% at 78% 60%,rgb(255 106 61/.28),transparent),linear-gradient(180deg,#070b26 0%,#2f47d8 78%,#6f86ee 100%)}
.copy{padding:64px 0 56px 64px;display:flex;flex-direction:column}
.label{font-size:16px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#f6f3ec;opacity:.9}
h1{margin-top:26px;font-family:Serif;font-size:${card.title.length > 16 ? 78 : 112}px;font-weight:400;line-height:.94;letter-spacing:-.02em}
p{margin-top:24px;font-size:26px;line-height:1.3;color:#d5dcff;max-width:17em}
.foot{margin-top:auto;font-size:18px;font-weight:600;color:#f6f3ec;display:flex;gap:12px;align-items:center}
.tm{display:inline-flex;gap:4px}.tm i{width:20px;height:20px;background:#f6f3ec;border-radius:5px}.tm i+i{border-radius:50%}
.media{position:relative;margin:64px 0 0 40px}
.media img{position:absolute;left:0;top:${card.wide ? '150px' : '0'};height:${card.contain ? '520px' : card.wide ? 'auto' : '566px'};width:${card.contain ? '640px' : card.wide ? '760px' : 'auto'};min-width:${card.contain || card.wide ? '0' : '760px'};object-fit:${card.contain ? 'contain' : 'cover'};object-position:left top;${card.contain ? '' : 'border-radius:18px 0 0 ' + (card.wide ? '18px' : '0') + ';box-shadow:0 30px 80px rgb(0 0 0/.35)'}}
</style><div class="copy"><div class="label">${card.label}</div><h1>${card.title}</h1><p>${card.line}</p><div class="foot"><span class="tm"><i></i><i></i></span>liltaya.github.io</div></div><div class="media"><img src="${file(card.image)}"></div>`;

mkdirSync('public/og', { recursive: true });
mkdirSync('.og-tmp', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const card of cards) {
  const path = resolve(`.og-tmp/${card.name}.html`);
  writeFileSync(path, html(card));
  await page.goto(pathToFileURL(path).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${card.name}.png` });
  console.log(card.name);
}
await browser.close();
rmSync('.og-tmp', { recursive: true });
