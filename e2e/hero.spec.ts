import { expect, test, type Page } from '@playwright/test';

test('Контакты, реакция Алмаза и экскурсия', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header a[href="tel:+79053725465"]').first()).toBeVisible();
  await expect(page.locator('footer a[href="tel:+79053725465"]')).toBeVisible();
  await page.locator('#s01 input[name=contact]').focus();
  await expect(page.locator('#s01 [data-photo-layer=person] > :only-child')).toHaveCSS(
    'background-image',
    /almaz-full(-carry)?-up\.webp/,
  );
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

const sizes = [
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
  [414, 736],
  [655, 740],
  [915, 823],
  [844, 390],
  [1920, 1080],
  [1536, 864],
  [1280, 800],
  [3440, 1440],
  [375, 850],
  [1440, 850],
];

function imageName(width: number, height: number, approved = false) {
  const portrait =
    width * 5 <= height * 4 ||
    (width > 512 && width < 760 && height >= width) ||
    (width >= 760 && width <= 848 && height >= 768) ||
    (width > 352 && width <= 512 && height > 544) ||
    (width <= 352 && height > 608);
  return 'almaz-full' + (portrait ? '-carry' : '') + (approved ? '-up' : '') + '.webp';
}

async function checkScene(page: Page, width: number, height: number) {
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
  await expect(submit).toBeEnabled({ timeout: 30000 });
  await expect(contact).toHaveAccessibleName(/Телефон или email/);
  const person = hero.locator('[data-photo-layer=person]');
  const photo = person.locator(':scope > :only-child');
  await expect(hero.locator('[data-photo-layer]')).toHaveCount(1);
  await expect(hero.getByRole('img', { name: 'Алмаз с коробкой на складе АЛГА' })).toBeVisible();
  const normal = imageName(width, height);
  const approved = imageName(width, height, true);
  const portrait = normal.includes('carry');
  const [x, y, w, h, sw, sh] = portrait
    ? [351, 1131, 327, 192, 1024, 1536]
    : [913, 662, 384, 252, 1536, 1024];
  const geometry = () =>
    hero.evaluate((section) =>
      Array.from(
        section.querySelectorAll('[data-photo-layer=person] > *, form, input, button'),
        (el) => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return [x + scrollX, y + scrollY, width, height];
        },
      ),
    );
  const scene = await hero.evaluate(async (section) => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const person = section.querySelector('[data-photo-layer=person]')!;
    const photo = person.firstElementChild!;
    const light = section.querySelector('[data-lighting]')!;
    const style = getComputedStyle(photo);
    const layers = [section, ...section.querySelectorAll('*')]
      .filter((el) => !el.closest('#hero-contact'))
      .flatMap((el) =>
        [null, '::before', '::after']
          .map((pseudo) => getComputedStyle(el, pseudo).backgroundImage)
          .filter((bg) => bg.includes('url(')),
      );
    const filters = [photo, person].flatMap((el) => {
      const css = getComputedStyle(el);
      return [css.filter, css.maskImage, css.backdropFilter || 'none'];
    });
    return {
      layers,
      filters,
      source: style.backgroundImage,
      size: style.backgroundSize,
      repeat: style.backgroundRepeat,
      frame: photo.getBoundingClientRect().toJSON() as DOMRect,
      r: section.querySelector('form')!.getBoundingClientRect().toJSON() as DOMRect,
      header: document.querySelector('header > div')!.getBoundingClientRect().bottom,
      scroll: scrollY,
      contentWidth: document.documentElement.scrollWidth,
      opacity: Number(getComputedStyle(light).opacity),
      gradient: getComputedStyle(light).backgroundImage,
      images: section.querySelectorAll('img,picture,video').length,
    };
  });
  const { frame, r, header, scroll, contentWidth, gradient } = scene;
  expect(scroll).toBe(0);
  expect(contentWidth).toBeLessThanOrEqual(width);
  await Promise.all(
    [hero.locator('h1'), hero.locator('[data-intro] p'), form, contact, consent, submit].map(
      async (element) => {
        await expect(element).toBeVisible();
        await expect(element).toBeInViewport({ ratio: 1 });
      },
    ),
  );
  expect(gradient).toContain('linear-gradient');
  expect(gradient).not.toContain('url(');
  expect(gradient).not.toContain('radial-gradient');
  expect(scene.opacity).toBeLessThanOrEqual(0.85);
  expect(scene.opacity).toBeGreaterThan(0);
  expect(scene.layers).toEqual([scene.source]);
  expect(scene.images).toBe(0);
  expect(scene.filters).toEqual(Array(6).fill('none'));
  expect(scene.size).toBe('contain');
  expect(scene.repeat).toBe('no-repeat');
  expect(scene.source).toMatch(/^url\(["']?[^"')]+["']?\)$/);
  expect(scene.source).toContain('/images/' + normal);
  expect(Math.abs(frame.height - (frame.width * sh) / sw)).toBeLessThan(1);
  expect(frame.left).toBeLessThan(0.5);
  expect(frame.top).toBeLessThan(0.5);
  expect(frame.right).toBeGreaterThan(width - 0.5);
  expect(frame.bottom).toBeGreaterThan(height - 0.5);
  expect(r.x).toBeCloseTo(frame.x + (x * frame.width) / sw, 0);
  expect(r.y).toBeCloseTo(frame.y + (y * frame.height) / sh, 0);
  expect(r.width).toBeCloseTo((w * frame.width) / sw, 0);
  expect(r.height).toBeCloseTo((h * frame.height) / sh, 0);
  const head = portrait ? [450, 775, 575, 950] : [845, 347, 978, 518];
  // Отдельные прямоугольники пальца, кисти и предплечья по обоим кадрам -up.
  const arm = portrait
    ? [
        [376, 915, 390, 950],
        [347, 950, 413, 1010],
        [256, 1010, 364, 1124],
      ]
    : [
        [767, 482, 784, 516],
        [736, 516, 802, 578],
        [688, 578, 786, 706],
      ];
  expect(frame.y + (head[1] * frame.height) / sh - header).toBeGreaterThan(3);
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
            left: rect.left,
            top: rect.top,
            bottom: rect.bottom,
          })),
        );
      }
      return bounds;
    }),
  );
  expect(lines.length).toBeGreaterThan(1);
  for (const line of lines) {
    expect(line.top).toBeGreaterThan(header);
    expect(line.left).toBeGreaterThanOrEqual(0);
    expect(line.right).toBeLessThanOrEqual(width);
    expect(line.bottom).toBeLessThanOrEqual(height);
    for (const [left, top, right, bottom] of [head, ...arm]) {
      expect(
        Math.max(
          frame.x + (left * frame.width) / sw - line.right,
          frame.y + (top * frame.height) / sh - line.bottom,
          line.left - frame.x - (right * frame.width) / sw,
          line.top - frame.y - (bottom * frame.height) / sh,
        ),
        JSON.stringify({ line, left, top }),
      ).toBeGreaterThan(0);
    }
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
  const before = await geometry();
  const checkImage = async (name: string) => {
    const dimensions = await photo.evaluate(async (el) => {
      const bg = getComputedStyle(el).backgroundImage;
      const url = /^url\(["']?([^"')]+)["']?\)$/.exec(bg)?.[1];
      if (!url) throw new Error('Ожидался один кадр: ' + bg);
      const img = new Image();
      img.src = url;
      await img.decode();
      return [new URL(url).pathname.split('/').pop(), img.naturalWidth, img.naturalHeight];
    });
    expect(dimensions).toEqual([name, sw, sh]);
  };
  await checkImage(normal);
  await contact.focus();
  await checkImage(approved);
  expect(await geometry()).toEqual(before);
  await contact.blur();
  await checkImage(normal);
  await contact.fill('invalid');
  await expect(contact).toHaveAttribute('aria-invalid', 'true');
  await contact.blur();
  await checkImage(approved);
  const error = hero.locator('.form-field-error');
  await expect(error).toBeVisible();
  await expect(form.locator('.form-field-error')).toHaveCount(0);
  await expect(contact).toHaveAttribute('aria-describedby', (await error.getAttribute('id'))!);
  expect(await geometry()).toEqual(before);
  const after = (await form.boundingBox())!;
  expect((await error.boundingBox())!.y).toBeGreaterThanOrEqual(after.y + after.height - 1);
}

for (const [width, height] of sizes) {
  test(
    'На первом экране одна кнопка консультации и вся форма на коробке ' + width + '×' + height,
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      await checkScene(page, width, height);
    },
  );
}

// Эквивалент масштаба окна 1920×1080 в CSS-пикселях и DPR во всех трёх движках.
for (const zoom of [1.25, 1.5]) {
  test.describe('Масштаб ' + zoom * 100 + '%', () => {
    const width = 1920 / zoom,
      height = 1080 / zoom;
    test.use({ viewport: { width, height }, deviceScaleFactor: zoom });
    test('Форма и кадр при увеличении', async ({ page }) => {
      await checkScene(page, width, height);
    });
  });
}

test('Быстрая смена ориентации и фокус сразу после изменения окна', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 850 });
  await page.goto('/');
  const contact = page.locator('#hero-contact input[name=contact]');
  await expect(page.locator('#hero-contact button')).toBeEnabled({ timeout: 30000 });
  const preloads = page.locator('link[rel=preload][as=image][href*="/images/almaz-full"]');
  await expect(preloads).toHaveCount(4);
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [655, 740],
    [915, 823],
    [375, 850],
  ]) {
    await page.setViewportSize({ width, height });
    await contact.focus();
    const selected = await page.evaluate(() => ({
      image: getComputedStyle(document.querySelector('#s01 [data-photo-layer=person] > :only-child')!)
        .backgroundImage,
      active: Array.from(
        document.querySelectorAll<HTMLLinkElement>(
          'link[rel=preload][as=image][href*="/images/almaz-full"]',
        ),
      )
        .filter((link) => !link.media || matchMedia(link.media).matches)
        .map((link) => [link.href.split('/').pop(), link.getAttribute('fetchpriority')]),
    }));
    expect(selected.image).toContain('/images/' + imageName(width, height, true));
    expect(selected.active).toHaveLength(3);
    expect(selected.active).toEqual(
      expect.arrayContaining([
        [imageName(width, height), 'high'],
        ['almaz-full-up.webp', 'low'],
        ['almaz-full-carry-up.webp', 'low'],
      ]),
    );
    await contact.blur();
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
