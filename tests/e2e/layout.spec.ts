import { expect, test } from '@playwright/test';
import { pages } from './pages';

const viewports = [
  { name: 'small Android', width: 360, height: 740 },
  { name: 'iPhone', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1280, height: 720 },
  { name: 'desktop', width: 1920, height: 1080 },
];

test.describe('layout sweep', () => {
  // The sweep sets its own viewport sizes, so it runs once, in the desktop project.
  test.skip(({ isMobile }) => isMobile, 'covered by the desktop project');
  for (const viewport of viewports) {
    for (const path of pages) {
      test(`${path} does not scroll sideways on ${viewport.name} (${viewport.width} px)`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  }
});

test('interactive controls are at least 24 px in both directions', async ({ page }) => {
  for (const path of ['/', '/lab/', '/work/forge/', '/recruiter/']) {
    await page.goto(path);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main a, main button, main input, main select, main summary, header a')]
        .filter((element) => element.offsetParent !== null && getComputedStyle(element).display !== 'inline')
        .map((element) => ({ text: (element.textContent ?? '').trim().slice(0, 30), box: element.getBoundingClientRect() }))
        .filter(({ box }) => box.width > 0 && (box.width < 24 || box.height < 24))
        .map(({ text, box }) => `${text} ${Math.round(box.width)}x${Math.round(box.height)}`),
    );
    expect(small, path).toEqual([]);
  }
});
