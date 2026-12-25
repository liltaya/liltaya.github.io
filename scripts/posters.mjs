// Captures the still image shown under each 3D view, from the 3D view itself.
// Usage: npm run build && npm run preview, then node scripts/posters.mjs
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const shots = [
  { name: 'hero', path: '/', at: 2.86, height: 1250 },
  { name: 'forge', path: '/work/forge/', at: 2.86, height: 1000 },
  { name: 'buildscope', path: '/work/buildscope/', at: 2.0, height: 1000 },
  { name: 'construction', path: '/work/construction-dashboard/', at: 7.5, height: 1000 },
  { name: 'platform', path: '/work/data-platform/', at: 3.0, height: 1000 },
  { name: 'robot', path: '/work/stair-robot/', at: 1.2, height: 1000 },
  { name: 'virus', path: '/work/virus-exe/', at: 4.0, height: 1000 },
];

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2.5 });
for (const shot of shots) {
  const page = await context.newPage();
  await page.goto(`${base}${shot.path}?capture=${shot.at}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-stage][data-state="live"]', { timeout: 30000 });
  await page.addStyleTag({
    content: `html, body, main, header, section, div { background: none !important; }
      .hero::after, [data-labels], .tools, .poster, .nav { display: none !important; }
      canvas { transition: none !important; opacity: 1 !important; }`,
  });
  await page.waitForTimeout(400);
  const png = await page.locator('[data-stage] canvas').first().screenshot({ omitBackground: true });
  for (const width of [1600, 800]) {
    const suffix = width === 1600 ? '' : `-${width}`;
    await sharp(png)
      .resize(width, Math.round((shot.height * width) / 1600), { fit: 'fill' })
      .webp({ quality: 70, alphaQuality: 80, effort: 6 })
      .toFile(`public/posters/${shot.name}${suffix}.webp`);
  }
  console.log(shot.name);
  await page.close();
}
await browser.close();
