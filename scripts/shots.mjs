import { chromium } from '@playwright/test';
const [base, out, ...specs] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
for (const spec of specs) {
  const [name, path, w, h, full, wait] = spec.split('|');
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +w < 500 ? 2 : 1, isMobile: +w < 500, hasTouch: +w < 500 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', name, e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', name, m.text()); });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(+(wait ?? 1200));
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: full === '1' });
  await ctx.close();
}
await browser.close();
