import { expect, test } from '@playwright/test';

const frame = '[data-stage-frame]';

test('without WebGL the home page keeps its still images and all of its content', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  const stage = page.locator(frame);
  await stage.getByRole('button', { name: 'Load 3D' }).click({ timeout: 2000 }).catch(() => undefined);
  await expect(stage).toHaveAttribute('data-state', 'static');
  await expect(stage.locator('img.overview')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Taisiia\s*Mamenko/);
  await expect(page.getByRole('link', { name: 'See the work' })).toBeVisible();
});

test('the hero text is on screen before any 3D code has loaded', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });
  await page.goto('/?3d=off', { waitUntil: 'load' });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(scripts.filter((url) => /\/(stage|showcase)\.[^/]+\.js$/.test(url))).toEqual([]);
});

test('tabs, buttons and the arrow keys choose a project on one screen, with no scrolling', async ({ page, isMobile }) => {
  await page.goto('/?3d=off');
  const stage = page.locator(frame);
  const rail = stage.getByRole('navigation', { name: 'Projects' });
  await expect(rail.getByRole('link')).toHaveCount(8);
  await expect(rail.locator('[aria-current]')).toHaveText('Hello');

  await page.getByRole('link', { name: 'See the work' }).click();
  await expect(stage.getByRole('heading', { level: 2, name: 'FORGE' })).toBeVisible();
  await expect(rail.locator('[aria-current]')).toHaveText('FORGE');
  await expect(stage.locator('[data-big="0"]')).not.toHaveAttribute('data-on', '');

  await rail.getByRole('link', { name: /^BuildScope/ }).click();
  await expect(stage.getByRole('heading', { level: 2, name: 'BuildScope' })).toBeVisible();
  await expect(stage.getByRole('heading', { level: 2, name: 'FORGE' })).toBeHidden();
  // The three facts under the text are left out on narrow screens.
  if (!isMobile) await expect(stage.getByText('706')).toBeVisible();

  await rail.locator('[aria-current]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(stage.getByRole('heading', { level: 2, name: 'Construction Dashboard' })).toBeVisible();
  await expect(stage.locator('#show-construction-dashboard').getByRole('link', { name: 'Case study' })).toBeVisible();
  await expect(stage.locator('#show-buildscope').getByRole('link', { name: 'Case study' })).toBeHidden();

  await stage.getByRole('button', { name: 'Next' }).click();
  await expect(rail.locator('[aria-current]')).toHaveText('Data Platform');
  await stage.getByRole('button', { name: 'Previous' }).click();
  await stage.getByRole('button', { name: 'Previous' }).click();
  await expect(rail.locator('[aria-current]')).toHaveText('BuildScope');

  // The stage is one screen: nothing above moved the page.
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  const box = await stage.boundingBox();
  expect(Math.round(box?.y ?? -1)).toBe(0);
});

test('the stage moves on to the next project by itself, and Pause stops it', async ({ page }) => {
  test.slow();
  await page.goto('/?3d=off');
  const stage = page.locator(frame);
  const current = stage.getByRole('navigation', { name: 'Projects' }).locator('[aria-current]');
  await expect(current).toHaveText('Hello');
  await page.mouse.move(600, 260);
  await expect(current).toHaveText('FORGE', { timeout: 15_000 });
  await stage.getByRole('button', { name: 'Pause' }).click();
  await expect(stage.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(600, 260);
  await page.waitForTimeout(9000);
  await expect(current).toHaveText('FORGE');
});

test('with reduced motion the projects are ordinary sections, one after another', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-xp]')).not.toHaveClass(/on/);
  await expect(page.locator(frame)).toHaveAttribute('data-state', 'static');
  for (const name of ['FORGE', 'AERO', 'BuildScope', 'Construction Dashboard', 'Data Platform', 'Stair-Climbing Robot', 'Virus.exe']) {
    await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
  }
});

test('with reduced motion a case study model is drawn once and offers no motion to pause', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/forge/');
  const stage = page.locator('.case-stage [data-stage]');
  if (isMobile) await stage.getByRole('button', { name: 'Load 3D model' }).click();
  await expect(stage).toHaveAttribute('data-state', 'live', { timeout: 30_000 });
  await expect(stage.getByRole('button', { name: /motion/ })).toBeHidden();
  // Let late fonts settle and keep the stage clear of the floating navigation, so that
  // two captures can only differ if the model itself was drawn again.
  await page.evaluate(() => document.fonts.ready);
  await stage.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(600);
  const before = await stage.locator('canvas').screenshot();
  await page.waitForTimeout(700);
  expect(Buffer.compare(before, await stage.locator('canvas').screenshot())).toBe(0);
});

test.describe('desktop', () => {
  test('on a desktop the carousel loads by itself and can be paused', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop behaviour');
    await page.goto('/');
    const stage = page.locator(frame);
    await expect(stage).toHaveAttribute('data-state', 'live', { timeout: 30_000 });
    await stage.getByRole('button', { name: 'Pause' }).click();
    await expect(stage.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('a case study model turns with the arrow keys', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop behaviour');
    await page.goto('/work/buildscope/');
    const stage = page.locator('.case-stage [data-stage]');
    await expect(stage).toHaveAttribute('data-state', 'live', { timeout: 30_000 });
    await stage.getByRole('button', { name: 'Pause motion' }).click();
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

test('on a phone the 3D carousel is only loaded on request', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone behaviour');
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });
  await page.goto('/');
  const stage = page.locator(frame);
  await expect(stage.locator('img.overview')).toBeVisible();
  await page.waitForTimeout(1500);
  expect(scripts.filter((url) => /\/showcase\.[^/]+\.js$/.test(url))).toEqual([]);
  await stage.getByRole('button', { name: 'Load 3D' }).click();
  await expect(stage).toHaveAttribute('data-state', 'live', { timeout: 30_000 });
});
