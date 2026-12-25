import { expect, test } from '@playwright/test';
import { pages } from './pages';

for (const path of pages) {
  test(`${path} has one h1, a title, a description and a canonical URL`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/Taisiia Mamenko/);
    expect((await page.locator('meta[name="description"]').getAttribute('content'))?.length).toBeGreaterThan(50);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://liltaya.github.io${path}`);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/liltaya\.github\.io\/og\/.+\.png$/);
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('primary navigation reaches every section', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Primary' });
  await nav.getByRole('link', { name: 'Work' }).click();
  await expect(page).toHaveURL(/\/work\/$/);
  await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'Lab' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Three benches');
  await nav.getByRole('link', { name: 'Notes' }).click();
  await expect(page).toHaveURL(/\/notes\/$/);
  await nav.getByRole('link', { name: /Recruiter/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Taisiia Mamenko');
});

test('the hero carries the name, the headline, both calls to action and verified links', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.xp-hero');
  await expect(hero.getByRole('heading', { level: 1 })).toContainText('Taisiia Mamenko');
  await expect(hero.getByRole('heading', { level: 1 })).toContainText('Engineering beyond the screen.');
  await expect(hero.getByRole('link', { name: /View selected work/ })).toHaveAttribute('href', '#show-forge');
  await expect(hero.getByRole('link', { name: /Download résumé/ })).toHaveAttribute('href', '/Taisiia_Mamenko_Resume.pdf');
  await expect(hero.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/liltaya');
  await expect(hero.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', /linkedin\.com\/in\/taya-mamenko/);
});

test('links to the previous single-page site still land on the right page', async ({ page }) => {
  await page.goto('/#/work/platform');
  await expect(page).toHaveURL(/\/work\/data-platform\/$/);
  await page.goto('/#buildscope');
  await expect(page).toHaveURL(/\/work\/buildscope\/$/);
});

test('the résumé and the live FORGE demo are served', async ({ request }) => {
  expect((await request.get('/Taisiia_Mamenko_Resume.pdf')).headers()['content-type']).toContain('pdf');
  expect((await request.get('/forge/')).status()).toBe(200);
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://liltaya.github.io/sitemap-index.xml');
});

test('an unknown address gets the 404 page', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nothing is filed here.');
});

test('the recruiter view states education, availability, skills, projects and contact without any canvas', async ({ page }) => {
  await page.goto('/recruiter/');
  await expect(page.locator('canvas')).toHaveCount(0);
  const main = page.locator('main');
  for (const text of ['BASc, Engineering Science', 'December 2026 to August 2027', 'Technical skills', 'Strongest projects', 'Branding Specialist', 'tma133@sfu.ca']) {
    await expect(main.getByText(text, { exact: false }).first()).toBeVisible();
  }
  await expect(main.getByRole('link', { name: /Download résumé/ })).toBeVisible();
});
