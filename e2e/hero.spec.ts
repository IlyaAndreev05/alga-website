import { expect, test } from '@playwright/test';

test('Границы формы совпадают с лицевой стороной коробки на каждом кадре', async ({ page }) => {
  await page.goto('/');
  const photo = page.locator('#s01 picture img');
  const lead = page.locator('#s01 form');
  for (const width of [320, 375, 699, 700, 768, 1024, 1025, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const portrait = width <= 1024;
    await expect
      .poll(() => photo.evaluate((image: HTMLImageElement) => image.currentSrc))
      .toContain(portrait ? 'carry.webp' : 'packing.webp');
    const frame = await photo.boundingBox();
    const form = await lead.boundingBox();
    if (!frame || !form) throw new Error('Первый экран не виден');
    // Source coordinates are measured against the original photographs.
    const [left, top, right, bottom, sourceWidth] = portrait
      ? [319, 805, 805, 1106, 1122]
      : [881, 552, 1472, 964, 1536];
    const scale = frame.width / sourceWidth;
    const offsets = [
      form.x - frame.x - left * scale,
      form.y - frame.y - top * scale,
      form.x + form.width - frame.x - right * scale,
      form.y + form.height - frame.y - bottom * scale,
    ];
    expect(Math.max(...offsets.map(Math.abs)), String(width)).toBeLessThan(1);
    expect(form.x).toBeGreaterThanOrEqual(0);
    expect(form.x + form.width).toBeLessThanOrEqual(width);
  }
});
test('Контакты, реакция Алмаза и экскурсия', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header a[href="tel:+79534816249"]')).toBeVisible();
  await expect(page.locator('footer a[href="tel:+79053725465"]')).toBeVisible();
  await page.locator('#s01 input[name=contact]').fill('lead@example.test');
  await expect(page.locator('#s01 picture + div')).toHaveCSS('opacity', '1');
  await expect(page.locator('#s21 video[preload="none"]')).toHaveCount(3);
  await page
    .locator('#s10')
    .getByRole('button', { name: /Акты по ЭДО/ })
    .click();
  await expect(page.locator('#s10')).toContainText('Направляем акты');
});

test('На главной и у партнёров одинаковые уровни лояльности', async ({ page }) => {
  for (const path of ['/', '/partners/']) {
    await page.goto(path);
    const tiers = page.getByRole('region', { name: 'Программа лояльности' }).locator('li');
    await expect(tiers).toHaveText([
      /Уровень 1\s*от 100\s000 ₽\s*3%/,
      /Уровень 2\s*от 200\s000 ₽\s*5%/,
      /Уровень 3\s*от 500\s000 ₽\s*7%/,
    ]);
  }
});
