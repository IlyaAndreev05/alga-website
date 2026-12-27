import { expect, test } from '@playwright/test';

test('Форма помещается в кадр сайта и совпадает с коробкой на широких экранах', async ({ page }) => {
  await page.goto('/');
  const photo = page.locator('#s01 picture:first-child img');
  const lead = page.locator('#s01 form');
  for (const width of [320, 375, 699, 700, 768, 1024, 1025, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });

    await expect
      .poll(() => photo.evaluate((image: HTMLImageElement) => image.currentSrc))
      .toContain(width <= 1024 ? 'almaz-carry.webp' : 'almaz.webp');
    const frame = await photo.boundingBox();
    const form = await lead.boundingBox();
    if (!frame || !form) throw new Error('Первый экран не виден');
    const [left, top, right, bottom, sourceWidth] =
      width <= 1024 ? [198, 826, 916, 1250, 1122] : [857, 574, 1465, 964, 1536];
    const scale = frame.width / sourceWidth;
    const offsets = [
      form.x - frame.x - left * scale,
      form.y - frame.y - top * scale,
      form.x + form.width - frame.x - right * scale,
      form.y + form.height - frame.y - bottom * scale,
    ];
    if (width >= 700) expect(Math.max(...offsets.map(Math.abs)), String(width)).toBeLessThan(1);
    else expect(form.y + form.height).toBeLessThan(900);
    expect(form.x).toBeGreaterThanOrEqual(0);
    expect(form.x + form.width).toBeLessThanOrEqual(width);
  }
});
test('Контакты, реакция Алмаза и экскурсия', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header a[href="tel:+79534816249"]')).toBeVisible();
  await expect(page.locator('footer a[href="tel:+79053725465"]')).toBeVisible();
  await page.locator('#s01 input[name=contact]').focus();
  await expect(page.locator('#s01 picture + picture img')).toHaveCSS('opacity', '1');
  await expect(page.locator('#s21 video')).toHaveCount(0);
  const journey = page.locator('#s10');
  await expect(journey.locator('svg[viewBox="0 0 800 420"]')).toBeVisible();
  const next = journey.getByRole('button', { name: 'Следующий этап' });
  await next.press('Home');
  await next.click();
  await expect(journey.getByRole('heading', { name: 'Договор' })).toBeVisible();
  await next.press('ArrowRight');
  await expect(journey.getByRole('heading', { name: 'Подключение по API' })).toBeVisible();
  await next.click();
  await journey.getByRole('button', { name: 'Живое фото' }).click();
  await expect(journey.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await next.press('End');
  await expect(journey).toContainText('Направляем акты');
  await page.goto('/blog/sklad-kazan/');
  await expect(page.locator('main video[preload="none"]')).toHaveCount(3);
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

test('Кнопка консультации доступна без прокрутки на коротких экранах', async ({ page }) => {
  for (const [width, height] of [
    [320, 480],
    [320, 568],
    [390, 844],
    [812, 375],
    [1024, 600],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const button = page.locator('#s01 button[type=submit]');
    await expect(button).toBeInViewport({ ratio: 1 });
  }
});
