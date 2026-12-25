import { expect, test } from '@playwright/test';

test('without WebGL the hero keeps its still image and all of its content', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  const stage = page.locator('.hero [data-stage]');
  await stage.getByRole('button', { name: 'Load 3D model' }).click({ timeout: 2000 }).catch(() => undefined);
  await expect(stage).toHaveAttribute('data-state', 'static');
  await expect(stage.locator('img.poster')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Engineering beyond the screen.');
  await expect(page.getByRole('link', { name: /View selected work/ })).toBeVisible();
});

test('the hero text is on screen before any 3D code has loaded', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });
  await page.goto('/?3d=off', { waitUntil: 'load' });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(scripts.filter((url) => /\/stage\.[^/]+\.js$/.test(url))).toEqual([]);
});

test('with reduced motion the model is drawn once and offers no motion to pause', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/forge/');
  const stage = page.locator('.case-stage [data-stage]');
  if (isMobile) await stage.getByRole('button', { name: 'Load 3D model' }).click();
  await expect(stage).toHaveAttribute('data-state', 'live', { timeout: 30_000 });
  await expect(stage.getByRole('button', { name: /motion/ })).toBeHidden();
  // Let late fonts settle and keep the stage clear of the sticky bars, so that two
  // captures can only differ if the model itself was drawn again.
  await page.evaluate(() => document.fonts.ready);
  await stage.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(600);
  const before = await stage.locator('canvas').screenshot();
  await page.waitForTimeout(700);
  expect(Buffer.compare(before, await stage.locator('canvas').screenshot())).toBe(0);
});

test.describe('desktop', () => {
  test('on a desktop the model loads by itself, turns with the arrow keys and can be paused', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop behaviour');
    await page.goto('/work/buildscope/');
    const stage = page.locator('.case-stage [data-stage]');
    await expect(stage).toHaveAttribute('data-state', 'live', { timeout: 30_000 });
    const pause = stage.getByRole('button', { name: 'Pause motion' });
    await pause.click();
    await expect(stage.getByRole('button', { name: 'Resume motion' })).toHaveAttribute('aria-pressed', 'true');
    const canvas = stage.locator('canvas');
    await page.waitForTimeout(300);
    const before = await canvas.screenshot();
    await canvas.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    expect(Buffer.compare(before, await canvas.screenshot())).not.toBe(0);
  });
});

test('on a phone the 3D model is only loaded on request', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone behaviour');
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });
  await page.goto('/');
  const stage = page.locator('.hero [data-stage]');
  await expect(stage.locator('img.poster')).toBeVisible();
  await page.waitForTimeout(1500);
  expect(scripts.filter((url) => /\/stage\.[^/]+\.js$/.test(url))).toEqual([]);
  await stage.getByRole('button', { name: 'Load 3D model' }).click();
  await expect(stage).toHaveAttribute('data-state', 'live', { timeout: 30_000 });
});
