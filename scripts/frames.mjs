import { chromium } from '@playwright/test';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
for (const path of ['/', '/work/forge/']) {
  const page = await browser.newPage({ viewport: { width: 1350, height: 940 } });
  await page.goto('http://127.0.0.1:4321' + path, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-stage][data-state="live"]');
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => new Promise((resolve) => { const t = []; let last = performance.now(); let n = 0; const f = (now) => { t.push(now - last); last = now; if (++n < 60) requestAnimationFrame(f); else resolve({ avg: t.reduce((a, b) => a + b) / t.length, max: Math.max(...t), dpr: document.querySelector('[data-stage]').dataset.dpr }); }; requestAnimationFrame(f); }));
  console.log(path, JSON.stringify(r));
  await page.close();
}
await browser.close();
