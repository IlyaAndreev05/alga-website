import { expect, test } from '@playwright/test';

test('Форма привязана к коробке при любых пропорциях окна', async ({ page }) => {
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
    expect(Math.max(...offsets.slice(0, 3).map(Math.abs)), String(width)).toBeLessThan(1);
    expect(offsets[3]).toBeGreaterThan(-1);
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

test('Лицо отделено от текста и шапки, форма остаётся на коробке', async ({ page }) => {
  for (const [width, height] of [
    [320, 480],
    [320, 568],
    [360, 640],
    [375, 667],
    [390, 844],
    [512, 650],
    [640, 720],
    [699, 768],
    [812, 375],
    [1024, 600],
    [1280, 720],
    [1440, 768],
    [1920, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const hero = page.locator('#s01');
    const photo = hero.locator('picture:first-child img');
    const form = hero.locator('form');
    const portrait = width < 700;
    const frame = (await photo.boundingBox())!;
    const original = (await form.boundingBox())!;
    const scale = frame.width / (portrait ? 1122 : 1536);
    expect(original.x).toBeCloseTo(frame.x + (portrait ? 198 : 857) * scale, 0);
    expect(original.y).toBeCloseTo(frame.y + (portrait ? 826 : 574) * scale, 0);
    expect(original.width).toBeCloseTo((portrait ? 718 : 608) * scale, 0);
    expect(original.height).toBeCloseTo((portrait ? 424 : 390) * scale, 0);
    const header = (await page.locator('header > div').first().boundingBox())!;
    const title = (await hero.locator('h1').boundingBox())!;
    const head = {
      x: frame.x + (portrait ? 382 : 735) * scale,
      y: frame.y + 65 * scale,
    };
    expect(head.y - header.y - header.height, width + '×' + height).toBeGreaterThan(3);
    expect(
      Math.max(head.x - title.x - title.width, head.y - title.y - title.height),
      width + '×' + height,
    ).toBeGreaterThan(3);
    if (width === 1280) await expect(form).toBeInViewport({ ratio: 1 });
    const fullyInside = () =>
      form.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return (
          Array.from(element.querySelectorAll('input, label, button')).every((control) => {
            const rect = control.getBoundingClientRect();
            return rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1;
          }) &&
          !Array.from(element.querySelectorAll('*')).some((child) =>
            ['auto', 'scroll'].includes(getComputedStyle(child).overflowY),
          )
        );
      });
    expect(await fullyInside(), width + '×' + height).toBe(true);
    await hero.locator('input[name=contact]').fill('invalid');
    await expect(hero.locator('input[name=contact]')).toHaveAttribute('aria-invalid', 'true');
    await expect(hero.locator('.form-field-error').first()).toBeVisible();
    await expect(form.locator('.form-field-error')).toHaveCount(0);
    expect(await fullyInside(), width + '×' + height).toBe(true);
    const invalid = (await form.boundingBox())!;
    const invalidFrame = (await photo.boundingBox())!;
    expect(invalid.x - invalidFrame.x).toBeCloseTo(original.x - frame.x, 0);
    expect(invalid.y - invalidFrame.y).toBeCloseTo(original.y - frame.y, 0);
    expect(invalid.width).toBeCloseTo(original.width, 0);
    expect(invalid.height).toBeCloseTo(original.height, 0);
    const button = form.getByRole('button', { name: 'Получить консультацию' });
    await button.scrollIntoViewIfNeeded();
    await expect(button).toBeInViewport({ ratio: 1 });
  }
});

test('На коротком экране можно перейти к консультации с первого экрана', async ({ page }) => {
  for (const [width, height] of [
    [320, 480],
    [375, 667],
    [512, 650],
    [640, 720],
    [812, 375],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const action = page.locator('#s01').getByRole('link', { name: 'Получить консультацию' });
    await expect(action).toBeInViewport({ ratio: 1 });
    await action.click();
    await expect(page.locator('#hero-contact')).toBeFocused();
    await expect(page.locator('#hero-contact input[name=contact]')).toBeInViewport();
  }
});
