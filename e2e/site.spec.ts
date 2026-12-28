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
  const calc = page.locator('#s08');
  const fbs = calc.getByRole('radio', { name: 'FBS' });
  await fbs.focus();
  await fbs.press('Space');
  const weekly = calc.getByLabel(/Отгрузки за неделю/);
  await weekly.fill('1000');
  await calc.getByLabel(/Объём единицы/).fill('0,5');
  await calc.getByLabel(/Отгрузки за месяц/).fill('100');
  await calc.getByLabel(/Средний остаток/).fill('100');
  await expect(calc.locator('aside')).toContainText(/1\s?990\s?₽/);
  await expect(calc.locator('aside')).toContainText(/19,9\s?₽/);
  await weekly.fill('3001');
  await expect(calc.locator('aside')).toContainText(/1\s?890\s?₽/);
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
for (const [width, height] of [
  [375, 850],
  [655, 740],
  [915, 823],
  [1440, 850],
])
  test('@visual Первый экран ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('#hero-contact button[type=submit]')).toBeEnabled({ timeout: 30000 });
    await expect(page).toHaveScreenshot('hero-' + width + '.png', {
      animations: 'disabled',
      timeout: 20000,
      threshold: 0.035,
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
test('Логотип светлеет при наведении без сдвига', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const logo = page.locator('header [data-home-link] svg');
  const before = await logo.boundingBox();
  const color = await logo.evaluate((element) => getComputedStyle(element).color);
  await logo.hover();
  await expect(logo).not.toHaveCSS('color', color);
  await expect(logo).toHaveCSS('filter', 'none');
  expect(await logo.boundingBox()).toEqual(before);
});
test('Обсуждение сметы на главной', async ({ page }) => {
  await page.goto('/');
  const calc = page.locator('#s08');
  await calc.getByLabel(/Количество товара/).fill('100');
  await calc.getByText('Как определить габарит товара?').click();
  await expect(calc.getByText(/Сложите длину/)).toBeVisible();
  await calc.locator('summary').filter({ hasText: 'Доставка' }).click();
  const city = calc.getByRole('combobox', { name: 'Направление' });
  await city.fill('Масква');
  await city.press('Enter');
  await expect(city).toHaveValue('Москва');
  const service = calc.getByRole('combobox', { name: 'Добавить: Доставка' });
  await service.fill('короб');
  await service.press('Enter');
  await calc.getByLabel(/Количество, короб/).fill('2');
  await expect(calc.locator('aside')).toContainText(/1\s?600\s?₽/);
  const request = calc.getByRole('button', { name: 'Обсудить поставку', exact: true });
  await request.click();
  const dialog = page.getByRole('dialog', { name: 'Обсудить поставку' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('textbox')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(request).toBeFocused();
});

test('MAX и единый номер в подвале', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('footer');
  await expect(footer.locator('a[href^="https://max.ru/u/"]').first()).toBeVisible();
  await expect(footer.locator('a[href="tel:+79053725465"]').first()).toBeVisible();
});
test('Поля расходов выровнены при переносе подписей и ошибке', async ({ page }) => {
  await page.setViewportSize({ width: 650, height: 900 });
  await page.goto('/warehouse-costs/');
  const rent = page.locator('input[id$="-rent"]');
  const payroll = page.locator('input[id$="-payroll"]');
  async function expectAligned() {
    const first = await rent.boundingBox();
    const second = await payroll.boundingBox();
    expect(Math.abs(first!.y + first!.height - second!.y - second!.height)).toBeLessThan(1);
  }
  await expectAligned();
  await rent.fill('-1');
  await expect(rent).toHaveAttribute('aria-invalid', 'true');
  await expectAligned();
});

test('Ноутбук следует за мышью за пределами иллюстрации и плавно отпускает поворот', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const scene = page.locator('#s23 img').locator('../../..');

  async function placeScene(top: number) {
    await scene.evaluate((element, viewportTop) => {
      window.scrollBy({ top: element.getBoundingClientRect().top - viewportTop, behavior: 'instant' });
    }, top);
  }

  const pitch = () =>
    scene.evaluate((element) => (element as HTMLElement).style.getPropertyValue('--pitch'));

  await expect
    .poll(
      async () => {
        await placeScene(500);
        await page.mouse.move(20, 350);
        await page.mouse.move(19, 350);
        return parseFloat(await pitch());
      },
      { timeout: 15_000 },
    )
    .toBeGreaterThan(0);
  const closePitch = parseFloat(await pitch());

  await placeScene(950);
  await expect.poll(async () => parseFloat(await pitch())).toBeLessThan(closePitch);
  expect(parseFloat(await pitch())).toBeGreaterThan(0);

  const height = await scene.evaluate((element) => element.getBoundingClientRect().height);
  await placeScene(-height - 160);
  await expect.poll(async () => parseFloat(await pitch())).toBeLessThan(0);

  await placeScene(1400);
  await expect.poll(pitch).toBe('');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await placeScene(450);
  await page.mouse.move(21, 351);
  await expect.poll(pitch).toBe('');
});

test('Поля строки услуг имеют общий нижний край при ошибке количества', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/calculator/');
  const quantity = page.getByLabel(/Количество товара/);
  const size = page.getByLabel('Габарит товара');
  for (const value of ['2', '0']) {
    await quantity.fill(value);
    await expect(quantity).toHaveAttribute('aria-invalid', String(value === '0'));
    const a = await quantity.boundingBox(),
      b = await size.boundingBox();
    expect(Math.abs(a!.y + a!.height - b!.y - b!.height)).toBeLessThan(1);
  }
});
test('Поиск услуг прощает опечатку и позволяет собрать смету', async ({ page }) => {
  await page.goto('/prices/');
  await page.getByRole('searchbox', { name: 'Поиск услуг' }).fill('маркировкка');
  await expect(page.getByRole('link', { name: 'Маркировка товара', exact: false })).toBeVisible();
  await page.goto('/calculator/');
  await page.getByLabel(/Количество товара/).fill('12');
  await page.locator('#s08 summary').filter({ hasText: 'Обработка' }).click();
  const search = page.getByLabel('Добавить: Обработка');
  for (let i = 0; i < 2; i++) {
    await search.fill('маркировкка');
    await page.getByRole('option', { name: /Маркировка товара/ }).click();
  }
  await expect(page.locator('#s08 input[id$="-quantity"]').nth(1)).toHaveValue('12');
  await expect(page.locator('#s08 aside')).toContainText(/96\s?₽/);
});
