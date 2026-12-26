import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { readdirSync, readFileSync } from 'node:fs';

const routes = readdirSync('.next/server/app', { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.html') && !f.startsWith('_'))
  .map((f) => (f === 'index.html' ? '/' : '/' + f.slice(0, -5) + '/'));
for (const route of routes)
  test(route, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error' && /hydration|react error/i.test(message.text()))
        errors.push(message.text());
    });
    const response = await page.goto(route);
    expect(response?.ok()).toBe(true);
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('h1')).toHaveCount(1);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      });
      expect
        .soft(await page.evaluate(() => document.documentElement.scrollWidth), route + ' ' + width)
        .toBeLessThanOrEqual(width);
    }
    expect(errors).toEqual([]);
  });
test('Клавиатура и расчёт FBS', async ({ page }) => {
  await page.goto('/calculator/');
  await expect(page.locator('[inert] #s08')).toHaveCount(0, { timeout: 30000 });
  const fbo = page.getByRole('radio', { name: 'FBO', exact: true });
  await expect(fbo).toBeChecked();
  await fbo.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'FBS', exact: true })).toBeChecked();
  for (const [key, value] of Object.entries({
    length: 20,
    width: 10,
    height: 5,
    quantity: 100,
    weekly: 1000,
    stock: 100,
    days: 2,
  }))
    await page.locator('#s08 input[id$="-' + key + '"]').fill(String(value));
  await expect(page.locator('#s08 aside')).toContainText(/3\s?012\s?₽/);
  await expect(page.getByRole('button', { name: 'Обсудить договор' })).toHaveCount(0);
  if (test.info().project.name === 'chromium') {
    for (const [name, extension, magic] of [
      ['PNG', 'png', '89504e47'],
      ['PDF', 'pdf', '25504446'],
      ['Excel', 'xlsx', '504b0304'],
    ]) {
      const download = page.waitForEvent('download');
      await page.getByRole('button', { name, exact: true }).click();
      const file = await download;
      expect(file.suggestedFilename()).toMatch(new RegExp('[.]' + extension + '$'));
      const path = test.info().outputPath('estimate.' + extension);
      await file.saveAs(path);
      expect(readFileSync(path).subarray(0, 4).toString('hex')).toBe(magic);
    }
  }
});
test('Доступность главной', async ({ page }) => {
  await page.goto('/');
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
});
for (const width of [375, 1440])
  test('@visual Первый экран ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot('hero-' + width + '.png', {
      animations: 'disabled',
      maxDiffPixelRatio: 0.002,
    });
  });

test('Шапка остаётся на месте до конца первого экрана', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const header = page.locator('header').first();
  await expect(header).toHaveAttribute('style', /transform/, { timeout: 30000 });
  await page.evaluate(() => window.scrollTo({ top: window.innerHeight - 1, behavior: 'instant' }));
  await expect(header).toBeInViewport({ ratio: 0.99 });
  await page.evaluate(() => window.scrollTo({ top: window.innerHeight + 400, behavior: 'instant' }));
  await expect(header).not.toBeInViewport();
});
test('Договор по смете на главной', async ({ page }) => {
  await page.goto('/');
  const calc = page.locator('#s08');
  await calc.getByRole('radio', { name: 'FBS', exact: true }).check({ force: true });
  const request = calc.getByRole('button', { name: 'Обсудить договор', exact: true });
  await request.click();
  const dialog = page.getByRole('dialog', { name: 'Обсудить договор' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('textbox')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(request).toBeFocused();
});

test('MAX и будущий чат менеджера', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer')).toContainText('MAX · +7 953 481-62-49');
  await expect(page.locator('a[href*="max.ru"]')).toHaveCount(0);
  await page.locator('#s20').scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: /Чат с менеджером/ })).toBeDisabled();
});
