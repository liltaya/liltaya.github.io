import { expect, test } from '@playwright/test';

test('the fault bench replays the recorded run and marks the machines it reached', async ({ page }) => {
  await page.goto('/lab/');
  const bench = page.locator('[data-forge-bench]');
  await expect(bench.getByText('Recorded data')).toBeVisible();
  await expect(bench.locator('[data-clock]')).toHaveText('0 min');
  await expect(bench.locator('[data-node]:visible').and(bench.locator('[data-node="P-401"]'))).not.toHaveClass(/departed/);

  const scrub = bench.getByRole('slider', { name: 'Simulated time' });
  await scrub.fill('3600');
  await expect(bench.locator('[data-clock]')).toHaveText('60 min');
  await expect(bench.locator('[data-relative]')).toHaveText('50 min after the fault');
  await expect(bench.locator('[data-node]:visible').and(bench.locator('[data-node="P-401"]'))).toHaveClass(/alarm/);
  await expect(bench.locator('[data-node]:visible').and(bench.locator('[data-node="PR-301"]'))).toHaveClass(/departed/);
  await expect(bench.locator('[data-node]:visible').and(bench.locator('[data-node="T-401"]'))).not.toHaveClass(/departed/);
  await expect(bench.locator('[data-read="P-401.flow"]:visible')).toHaveText('0');

  await scrub.focus();
  await page.keyboard.press('ArrowRight');
  await expect(scrub).toHaveValue('3630');

  await bench.getByRole('button', { name: /Thermal protection trips the motor/ }).click();
  await expect(bench.locator('[data-relative]')).toHaveText('43 min after the fault');

  await bench.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(bench.getByRole('button', { name: 'Pause', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(bench.locator('[data-clock]')).not.toHaveText('53 min');
  await bench.getByRole('button', { name: 'Pause', exact: true }).click();

  await expect(bench.getByRole('cell', { name: '719' })).toBeVisible();
  await expect(bench.getByRole('cell', { name: '434' })).toBeVisible();
});

test('the run history bench is driven with the keyboard', async ({ page }) => {
  await page.goto('/lab/');
  const bench = page.locator('[data-build-bench]');
  const selected = bench.locator('[data-run][aria-pressed="true"]');
  await expect(selected).toHaveCount(1);
  await expect(bench.locator('[data-subject]')).toHaveText('switch ledger rounding to banker’s rounding'.replace('’', "'"));
  await expect(bench.locator('[data-lane="integration-tests"] [data-value]')).toContainText('failed');
  await expect(bench.locator('[data-lane="package"] [data-value]')).toHaveText('blocked');

  await selected.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(bench.locator('[data-subject]')).toHaveText('move rounding into ledger.money');
  await expect(bench.locator('[data-lane="package"] [data-value]')).toContainText('passed');
  await page.keyboard.press('Home');
  await expect(bench.locator('[data-meta]')).toContainText('Run 1 of 30');
  await expect(bench.locator('[data-lane="lint"] [data-value]')).toContainText('failed');
});

test('the pump bench finds the design point and shows cavitation when the suction is starved', async ({ page }) => {
  await page.goto('/lab/');
  const bench = page.locator('[data-pump-bench]');
  await expect(bench.getByText('Simplified interactive model')).toBeVisible();
  await expect(bench.locator('[data-value="flow"]')).toHaveText('118');
  await expect(bench.locator('[data-state]')).toContainText('No cavitation');

  await bench.getByLabel('Pump speed').fill('50');
  await expect(bench.locator('[data-value="flow"]')).toHaveText('59');

  await bench.getByRole('button', { name: /Reset/ }).click();
  await expect(bench.locator('[data-value="flow"]')).toHaveText('118');
  await bench.getByLabel('Coolant temperature').fill('70');
  await bench.getByLabel('Suction resistance').fill('30');
  await expect(bench.locator('[data-state]')).toContainText('Cavitating');
});

test('each demonstration says what kind it is', async ({ page }) => {
  await page.goto('/lab/');
  for (const label of ['Live computational system', 'Simplified interactive model', 'Recorded data', 'Illustrative visualization']) {
    await expect(page.getByText(label).first()).toBeVisible();
  }
  await page.goto('/work/forge/?3d=off');
  await expect(page.locator('.case-stage').getByText('Illustrative visualization')).toBeVisible();
});

test('the architecture diagram opens each part', async ({ page }) => {
  await page.goto('/work/forge/?3d=off');
  const diagram = page.locator('[data-arch]');
  await diagram.getByRole('button', { name: /Browser demo/ }).click();
  await expect(diagram.locator('[data-detail="demo"]')).toBeVisible();
  await expect(diagram.locator('[data-detail="engine"]')).toBeHidden();
  await expect(diagram.locator('[data-detail="demo"]')).toContainText('59 state values');
});
