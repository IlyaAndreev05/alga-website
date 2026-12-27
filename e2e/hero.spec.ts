import { expect, test } from '@playwright/test';

test('Контакты, реакция Алмаза и экскурсия', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header a[href="tel:+79534816249"]')).toBeVisible();
  await expect(page.locator('footer a[href="tel:+79053725465"]')).toBeVisible();
  await page.locator('#s01 input[name=contact]').focus();
  await expect(
    page.locator('#s01 [data-photo-layer=person] [data-photo-part=face] > :last-child'),
  ).toHaveCSS('opacity', '1');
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

test('На первом экране одна кнопка консультации и вся форма на коробке', async ({ page }) => {
  test.setTimeout(180_000);
  const hero = page.locator('#s01');
  const form = hero.locator('#hero-contact form');
  const submit = form.locator('button[type=submit]');
  const contact = form.locator('input[name=contact]');
  const consent = form.locator('input[name=consent]');
  await page.goto('/');
  await expect(hero.locator('button')).toHaveCount(1);
  await expect(submit).toHaveAccessibleName(/^(Получить консультацию|Подготовить письмо)$/);
  await expect(hero.locator('a[href="#hero-contact"]')).toHaveCount(0);
  await expect(hero.getByRole('link', { name: 'Получить консультацию' })).toHaveCount(0);

  for (const [width, height] of [
    [320, 480],
    [320, 568],
    [360, 640],
    [375, 667],
    [390, 844],
    [430, 932],
    [512, 650],
    [568, 320],
    [600, 820],
    [667, 375],
    [640, 720],
    [699, 768],
    [700, 768],
    [768, 900],
    [768, 1024],
    [812, 375],
    [960, 865],
    [970, 938],
    [982, 720],
    [1024, 600],
    [1024, 900],
    [1025, 900],
    [1150, 850],
    [1280, 720],
    [1366, 768],
    [1440, 768],
    [1440, 900],
    [1920, 900],
    [2560, 1080],
  ]) {
    await test.step(width + '×' + height, async () => {
      await page.setViewportSize({ width, height });
      const { scroll, contentWidth, layers, gradient, backdrop, source, frame, r, top, header } =
        await hero.evaluate(async (section) => {
          await document.fonts.ready;
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const person = section.querySelector('[data-photo-layer=person]')!;
          const canvas = person.parentElement!;
          const box = person.querySelector('[data-photo-part=box] > :first-child')!;
          const face = person.querySelector('[data-photo-part=face] > :first-child')!;
          const light = section.querySelector('[data-lighting]')!;
          const warehouse = section.querySelector('[data-photo-layer=warehouse]')!;
          const photo = getComputedStyle(warehouse);
          const lamp = getComputedStyle(light, '::after');
          const level = (el: Element) => parseInt(getComputedStyle(el).zIndex) || 0;
          return {
            scroll: window.scrollY,
            contentWidth: document.documentElement.scrollWidth,
            layers: {
              warehouse: level(warehouse),
              light: level(light),
              person: level(person),
              fallback: Number(getComputedStyle(canvas, '::before').zIndex),
              counter: Number(getComputedStyle(canvas, '::after').zIndex),
            },
            gradient: getComputedStyle(light).backgroundImage,
            backdrop: {
              image: photo.backgroundImage,
              position: photo.backgroundPosition,
              lampImage: lamp.backgroundImage,
              lampPosition: lamp.backgroundPosition,
              overlay: light.getBoundingClientRect().toJSON(),
              size: photo.backgroundSize,
              bounds: warehouse.getBoundingClientRect().toJSON(),
            },
            source: getComputedStyle(box).backgroundImage,
            frame: box.getBoundingClientRect().toJSON(),
            top: face.getBoundingClientRect().toJSON(),
            r: section.querySelector('form')!.getBoundingClientRect().toJSON(),
            header: document.querySelector('header > div')!.getBoundingClientRect().toJSON(),
          };
        });
      expect(scroll).toBe(0);
      expect(contentWidth).toBeLessThanOrEqual(width);
      await Promise.all(
        [hero.locator('h1'), hero.locator('[data-intro] p'), form, contact, consent, submit].map(
          (element) => expect(element).toBeInViewport({ ratio: 1 }),
        ),
      );
      expect(gradient).toContain('linear-gradient');
      expect(gradient).not.toContain('url(');
      expect(backdrop.image).toContain('/images/hero-shelves.webp');
      expect(backdrop.overlay).toEqual(backdrop.bounds);
      expect(backdrop.lampImage).toBe(backdrop.image);
      expect(backdrop.lampPosition).toBe(backdrop.position);
      expect(backdrop.size).toBe('cover');
      expect(backdrop.bounds.left).toBe(0);
      expect(backdrop.bounds.top).toBeCloseTo(0, 0);
      expect(backdrop.bounds.width).toBe(width);
      expect(backdrop.bounds.height).toBeGreaterThanOrEqual(height);
      expect(layers.warehouse).toBeLessThan(layers.light);
      expect(layers.light).toBeLessThan(layers.person);
      expect(layers.counter).toBeLessThan(layers.fallback);
      expect(layers.fallback).toBeLessThanOrEqual(layers.person);

      // Measure against the actual image slices, independently of the CSS positioning variables.
      expect(source).toMatch(/almaz(-carry)?\.webp/);
      const portrait = source.includes('carry');
      const [x, y, w, h, sw, sh] = portrait
        ? [198, 826, 718, 424, 1122, 1402]
        : [857, 574, 608, 390, 1536, 1024];
      expect(r.x).toBeCloseTo(frame.x + (x * frame.width) / sw, 0);
      expect(r.y).toBeCloseTo(frame.y + (y * frame.height) / sh, 0);
      expect(r.width).toBeCloseTo((w * frame.width) / sw, 0);
      expect(r.height).toBeCloseTo((h * frame.height) / sh, 0);
      const headX = top.x + ((portrait ? 382 : 735) * top.width) / sw;
      const headY = top.y + (65 * top.height) / sh;
      // Block-level spans extend into empty space. Check each line of printed text.
      const lines = await hero.locator('[data-intro] h1, [data-intro] p').evaluateAll((elements) =>
        elements.flatMap((element) => {
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
          const bounds = [];
          while (walker.nextNode()) {
            const range = document.createRange();
            range.selectNodeContents(walker.currentNode);
            bounds.push(
              ...Array.from(range.getClientRects(), (rect) => ({
                right: rect.right,
                top: rect.top,
                bottom: rect.bottom,
              })),
            );
          }
          return bounds;
        }),
      );
      expect(headY - header.y - header.height).toBeGreaterThan(3);
      for (const line of lines) {
        expect(line.top - header.y - header.height).toBeGreaterThan(0);
        expect(
          Math.max(
            headX - line.right,
            headY - line.bottom,
            line.top - (top.y + ((portrait ? 460 : 368) * top.height) / sh),
          ),
        ).toBeGreaterThan(3);
        expect(Math.max(r.x - line.right, r.y - line.bottom)).toBeGreaterThan(0);
      }
      const issues = await form.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const errors: string[] = [];
        const controls = Array.from(
          element.querySelectorAll('input, label, button, strong, label > span:not([aria-hidden])'),
        ).filter((child) => child.getBoundingClientRect().width > 1);
        for (const [index, control] of controls.entries()) {
          const rect = control.getBoundingClientRect();
          if (
            rect.left < box.left - 1 ||
            rect.top < box.top - 1 ||
            rect.right > box.right + 1 ||
            rect.bottom > box.bottom + 1
          ) {
            errors.push('За краем формы: ' + control.tagName);
          }
          for (const other of controls.slice(index + 1)) {
            if (control.contains(other)) continue;
            const b = other.getBoundingClientRect();
            if (
              Math.min(rect.bottom, b.bottom) - Math.max(rect.top, b.top) > 1 &&
              Math.min(rect.right, b.right) - Math.max(rect.left, b.left) > 1
            ) {
              errors.push('Наложение: ' + control.tagName + ' и ' + other.tagName);
            }
          }
        }
        for (const child of [element.parentElement!, element, ...element.querySelectorAll('*')]) {
          const style = getComputedStyle(child);
          if (
            (/auto|scroll/.test(style.overflowY) && child.scrollHeight > child.clientHeight + 1) ||
            (/auto|scroll/.test(style.overflowX) && child.scrollWidth > child.clientWidth + 1)
          ) {
            errors.push('Внутренняя прокрутка: ' + child.tagName);
          }
        }
        return errors;
      });
      expect(issues).toEqual([]);
    });
  }
});

test('Ошибка контакта появляется под коробкой и не сдвигает форму', async ({ page }) => {
  for (const [width, height] of [
    [320, 480],
    [390, 844],
    [812, 375],
    [970, 938],
    [1024, 900],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const hero = page.locator('#s01');
    const form = hero.locator('#hero-contact form');
    const field = form.locator('input[name=contact]');
    await expect(form.locator('button[type=submit]')).toBeEnabled({ timeout: 30000 });
    const before = (await form.boundingBox())!;
    await field.pressSequentially('invalid');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    const error = hero.locator('.form-field-error').first();
    await expect(error).toBeVisible();
    await expect(form.locator('.form-field-error')).toHaveCount(0);
    const after = (await form.boundingBox())!;
    expect(after.x).toBeCloseTo(before.x, 0);
    expect(after.y + (await page.evaluate(() => window.scrollY))).toBeCloseTo(before.y, 0);
    expect(after.width).toBeCloseTo(before.width, 0);
    expect(after.height).toBeCloseTo(before.height, 0);
    expect((await error.boundingBox())!.y).toBeGreaterThanOrEqual(after.y + after.height - 1);
  }
});

test('Обе ошибки пустой формы полностью помещаются в секции на коротких экранах', async ({ page }) => {
  for (const [width, height] of [
    [320, 480],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const hero = page.locator('#s01');
    const form = hero.locator('#hero-contact form');
    await page.evaluate(() => document.fonts.ready);
    await form.locator('button[type=submit]').click();
    const errors = hero.locator('.form-field-error');
    await expect(errors).toHaveCount(2);
    const section = (await hero.boundingBox())!;
    const box = (await form.boundingBox())!;
    for (const error of await errors.all()) {
      await expect(error).toBeVisible();
      const bounds = (await error.boundingBox())!;
      expect(bounds.y).toBeGreaterThanOrEqual(box.y + box.height - 1);
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(section.y + section.height);
    }
  }
});
