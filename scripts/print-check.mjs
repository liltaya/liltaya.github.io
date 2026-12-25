// Prints the recruiter view to PDF and reports how many Letter pages it takes.
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const out = process.argv[3] ?? 'docs/screenshots/recruiter-print.pdf';
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`${base}/recruiter/`, { waitUntil: 'networkidle' });
const pdf = await page.pdf({ format: 'Letter', preferCSSPageSize: true, printBackground: false });
await browser.close();
writeFileSync(out, pdf);
const pages = (await PDFDocument.load(pdf)).getPageCount();
console.log(`${out}: ${pages} page(s)`);
if (pages !== 1) process.exit(1);
