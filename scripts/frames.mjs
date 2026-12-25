// Frame times of the 3D views. Usage: node scripts/frames.mjs [base]
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
for (const [path, frame] of [['/', '[data-stage-frame]'], ['/?at=1', '[data-stage-frame]'], ['/work/forge/', '[data-stage]']]) {
  const page = await browser.newPage({ viewport: { width: 1350, height: 940 } });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForSelector(`${frame}[data-state="live"]`);
  await page.waitForTimeout(2500);
  const result = await page.evaluate(
    (selector) =>
      new Promise((resolve) => {
        const times = [];
        let last = performance.now();
        const tick = (now) => {
          times.push(now - last);
          last = now;
          if (times.length < 60) requestAnimationFrame(tick);
          else resolve({ avg: Math.round(times.reduce((a, b) => a + b) / times.length), max: Math.round(Math.max(...times)), dpr: document.querySelector(selector).dataset.dpr });
        };
        requestAnimationFrame(tick);
      }),
    frame,
  );
  console.log(path, JSON.stringify(result));
  await page.close();
}
await browser.close();
