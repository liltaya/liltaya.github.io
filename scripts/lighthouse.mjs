// Measures pages with Lighthouse against a running preview server and writes a
// summary to docs/performance/. Usage: node scripts/lighthouse.mjs [base] [outDir] [paths...]
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const outDir = process.argv[3] ?? 'docs/performance';
const paths = process.argv.length > 4 ? process.argv.slice(4) : ['/', '/work/forge/', '/lab/', '/recruiter/'];
mkdirSync(outDir, { recursive: true });

const chrome = await launch({
  chromePath: process.env.CHROME_PATH,
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
});
const rows = [];
try {
  for (const path of paths) {
    for (const [form, config] of [['mobile', undefined], ['desktop', desktopConfig]]) {
      const result = await lighthouse(base + path, { port: chrome.port, output: 'json', logLevel: 'error' }, config);
      const { categories, audits } = result.lhr;
      const row = {
        path, form,
        performance: Math.round(categories.performance.score * 100),
        accessibility: Math.round(categories.accessibility.score * 100),
        bestPractices: Math.round(categories['best-practices'].score * 100),
        seo: Math.round(categories.seo.score * 100),
        fcp_ms: Math.round(audits['first-contentful-paint'].numericValue),
        lcp_ms: Math.round(audits['largest-contentful-paint'].numericValue),
        tbt_ms: Math.round(audits['total-blocking-time'].numericValue),
        cls: Number(audits['cumulative-layout-shift'].numericValue.toFixed(3)),
        transfer_kb: Math.round(audits['total-byte-weight'].numericValue / 1024),
      };
      rows.push(row);
      console.log(JSON.stringify(row));
    }
  }
} finally {
  await chrome.kill();
}
writeFileSync(`${outDir}/lighthouse.json`, JSON.stringify({ lighthouse: (await import('lighthouse/package.json', { with: { type: 'json' } })).default.version, base, rows }, null, 2) + '\n');
