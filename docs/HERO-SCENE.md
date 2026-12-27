# Первый экран АЛГА: восстановление сцены S01

## Фотографии

Четыре оригинальные генерации в формате PNG восстановлены из галереи, а не сгенерированы повторно. Для сайта используются их версии WebP в `public/images/`. При восстановлении сначала возьмите готовые WebP из Git: повторение промта не гарантирует совпадения лица, света и геометрии.

| Кадр                     | Исходная фотография | Расширенная фотография   |
| ------------------------ | ------------------- | ------------------------ |
| У стола                  | almaz.webp          | almaz-full.webp          |
| У стола, жест            | almaz-up.webp       | almaz-full-up.webp       |
| С коробкой в руках       | almaz-carry.webp    | almaz-full-carry.webp    |
| С коробкой в руках, жест | almaz-carry-up.webp | almaz-full-carry-up.webp |

Для расширения берите обычную позу. Исходные фотографии с жестом служат ориентиром: редактировать для каждой версии `-up` нужно уже расширенный обычный кадр, меняя только руку слева от зрителя.

## Слои и переключение

В [S01.tsx](../sections/S01.tsx) внутри `#s01` рамка `frame` объединяет текст `intro` (заголовок и подпись) и сцену `stage`. На одном холсте `canvas` находятся фотография `person → photo`, затемнение `lighting` и интерактивная форма `contact → LeadForm`. Алмаз, лампа, стеллажи и коробка — один кадр. Отдельных фрагментов, фоновой подложки из другого снимка, масок и фильтров нет.

Пути к изображениям формируйте через `publicPath`, включая ссылки `rel="preload" as="image"`. Обычный кадр загружается с высоким приоритетом по условию ориентации, оба кадра с жестом — с низким независимо от ориентации. В [S01.module.css](../sections/S01.module.css) селектор `.stage:has(input[name='contact']:is(:focus, :not(:placeholder-shown))) .photo` меняет только фон на `--photo-approved`. После потери фокуса непустое поле сохраняет жест, пустое возвращает обычную позу. Не смешивайте кадры переходом прозрачности.

## Геометрия

Начало координат — левый верхний угол исходного растра; X направлена вправо, Y вниз. Обе позы используют одну систему координат. Для вёрстки берите измеренные границы лицевой стороны, а не округлённые подсказки из промтов.

| Кадр       | Размер      | Коробка (X, Y) | Ширина × высота | Низ ≈ Y | Волосы сверху ≈ Y | Голова слева ≈ X | Центр головы ≈ X |
| ---------- | ----------- | -------------- | --------------- | ------- | ----------------- | ---------------- | ---------------- |
| Широкий    | 1536 × 1024 | 913, 662       | 384 × 252       | 915     | 347               | 845              | 910              |
| Портретный | 1024 × 1536 | 351, 1131      | 327 × 192       | 1324    | 775               | 450              | 512              |

Масштаб `--unit = --scene-width / --source-width` един для обеих осей. Высота холста равна высоте растра, умноженной на этот масштаб. Фон занимает холст через `center / contain no-repeat`. Умножьте X, Y, ширину и высоту коробки на тот же коэффициент, чтобы получить левый и верхний отступы формы и доступные размеры. Перемещайте холст целиком, не подгоняйте форму независимыми отступами. Нижняя обрезка ограничена избытком высоты фотографии над рамкой и составляет не более 94 исходных единиц для широкого кадра или 193 для портретного.

Поле, согласие и единственная кнопка консультации должны помещаться на коробке без внутренней прокрутки уже при загрузке. Ошибки и статус расположены сразу под коробкой; ошибки связаны с полями через `aria-describedby`.

### Медиазапросы

Условие портретной фотографии одинаково для CSS и `media` предзагрузки. Широкий кадр использует обратное условие.

```text
((max-aspect-ratio: 4/5) or ((32rem < width < 47.5rem) and (orientation: portrait)) or ((47.5rem <= width <= 53rem) and (height >= 48rem)) or ((22rem < width <= 32rem) and (height > 34rem)) or ((width <= 22rem) and (height > 38rem)))
```

- В широком режиме высота рамки — не меньше 20rem и 100svh. Ширина сцены зависит от ширины окна и доступной высоты после шапки; правый отступ привязывает коробку к области контента.
- Текст переходит над сценой при пропорциях до 4:5, портретной ориентации с шириной меньше 47.5rem, ширине до 53rem с высотой от 48rem или ширине до 32rem. Минимальная высота рамки — 28rem. Перестройка текста сама по себе не переключает фото.
- При ширине до 32rem короткое окно может сохранить широкий кадр с шириной сцены `min(255cqh, 195vw)`. Портретное правило имеет приоритет: `min(242vw, max(100vw, 178cqh))` с центрированием по горизонтали.
- Для заголовка отдельно учитывайте окна уже 47.5rem и ниже 38rem, шире 53rem и ниже 44rem, а также горизонтальные ниже 32rem.
- При ширине от 120rem и соотношении сторон от 9:4 ограничьте текст левой границей поднятого предплечья (X = 688), а не головы. Для коробки шириной от 18.5rem до 20rem уменьшите промежутки и минимальную высоту поля и кнопки: иначе на 390 × 844 кнопка выходит за нижнюю грань.
- При `(min-aspect-ratio: 2/1) and (height < 32rem) and (width <= 62.5rem)` согласуйте высоту сцены с компактной шапкой в [Header.module.css](../components/Header.module.css): под неё зарезервировано 3.5rem только на странице с S01.

### Свет и неприкосновенные зоны

На общем слое `lighting` два линейных градиента: горизонтальный от обоих краёв и вертикальный сверху. Ограничивайте непрозрачность всего слоя значением 0.85, чтобы даже в углах оставалось не меньше 15% фотографии. Границы видимого окна учитывают смещение холста и нижнюю обрезку.

| Кадр       | Прозрачная область по X | Полная прозрачность сверху начиная с Y |
| ---------- | ----------------------- | -------------------------------------- |
| Широкий    | 44–90%                  | 33%                                    |
| Портретный | 24–79%                  | 49%                                    |

Проверяйте обе позы: затемнение должно закончиться до волос, лица, шеи, плеч, корпуса, рук, поднятого пальца и коробки. Сохраните естественный тёплый свет единственной лампы справа сверху. Не добавляйте радиальные и диагональные градиенты, свечение или размытие.

## Проверка после восстановления

1. Выполните `npm run check`, затем `npm run test:e2e -- e2e/hero.spec.ts` в Chromium, Firefox и WebKit. Проверьте видимость текста и элементов формы, привязку к граням коробки, ошибки и отсутствие смещения при смене позы.
2. Проверьте масштаб браузера 125% и 150%, поворот из горизонтальной ориентации в вертикальную, быстрое изменение окна и немедленный фокус. Не должно быть пустого кадра или вспышки.
   В Playwright масштаб моделируется размером окна в CSS-пикселях и `deviceScaleFactor`. Для независимой проверки установите масштаб самой вкладки Chromium и повторите проверку поля и кнопки.
3. Выполните `npm run test:visual -- e2e/site.spec.ts`. Сравните 12 эталонов: 375 × 850, 655 × 740, 915 × 823 и 1440 × 850 в трёх браузерах. Анимации отключены, тайм-аут 20 секунд, `threshold: 0.035`, `maxDiffPixelRatio: 0.002`. Не обновляйте эталоны без просмотра различий.
4. Просмотрите пары снимков до и после фокуса на этих четырёх размерах, а также на 1920 × 1080, 320 × 480, 568 × 320, 812 × 375 и 844 × 390. При 915 × 823 особенно внимательно проверьте стеллажи над головой: перспектива должна быть непрерывной. Проверьте края кадра, лампу, пропорции человека и неподвижность формы.
5. Соберите экспорт командой `NEXT_PUBLIC_BASE_PATH=/alga-website SITE_URL=https://ilyaandreev05.github.io/alga-website/ npm run build:static`. Откройте страницу с префиксом, смените ориентацию и позу. Убедитесь, что все четыре URL с префиксом доступны без HTTP 404 и ошибок JavaScript.

Контрольные размеры окна (ширина × высота):

320 × 480, 320 × 568, 360 × 640, 375 × 667, 390 × 844, 414 × 736, 430 × 932, 512 × 650, 568 × 320, 600 × 820, 655 × 740, 915 × 823, 667 × 375, 640 × 720, 699 × 768, 700 × 768, 768 × 900, 768 × 1024, 812 × 375, 844 × 390, 960 × 865, 970 × 938, 982 × 720, 1024 × 600, 1024 × 900, 1025 × 900, 1150 × 850, 1280 × 720, 1366 × 768, 1440 × 768, 1440 × 900, 1920 × 900, 2560 × 1080, 1920 × 1080, 1536 × 864, 1280 × 800, 3440 × 1440.

## Оригинальные промты

### almaz.webp → almaz-full.webp

```text
Outpaint this exact existing photograph by expanding the canvas in ALL FOUR directions, especially UP and LEFT. Deliver a single wide landscape photograph ratio 3:2. Zoom OUT to almost half the original scale. Keep exactly the supplied man Almaz, his face, his exact pose and hands, brown t shirt, warm hanging lamp, fully blank large straight-on rectangular carton on the workbench, all original proportions unchanged. The man must be SMALLER in frame. The top of his hair should be 44% down from the top of the new frame. His head is at 59% of image width. Bottom of the carton at 92% height, right edge of box at 84% image width. Maintain the flat wide front face of the box parallel to the camera. Extend warehouse rack uprights high above his head by several levels of shelves of boxes, continue at the same angles naturally and seamlessly in all directions. A single uninterrupted row of metal shelves receding into the distance to left edge in dim light. Show more of the dark worktop below. Preserve the single glowing industrial lamp to his upper right, continuing its cord upwards. No new lights. Very dark atmospheric warm natural light exactly as original. No text logos or people added, no montage, borders, graphics, lighting effects or color gradients. Seamless authentic detailed photo. Preserve his exact likeness.
```

### almaz-full.webp → almaz-full-up.webp

```text
Only edit the man's right forearm at viewer left, bending it to give a thumbs up near his shoulder while he still looks into camera. Keep the entire rest of photo pixel-perfect unchanged especially the face, hand on box, cardboard box, backdrop, shelves, lighting, framing, resolution. The front box face must stay EXACTLY at x=912 to 1298 and y=661 to 915 on the 1536 by 1024 frame. No zoom whatsoever.
```

### almaz-carry.webp → almaz-full-carry.webp

```text
OUTPAINT to a much wider field of view, output vertical 2:3 photograph. Extend this exact photo a long way ABOVE his head and to both sides, a small amount below. Zoom out by a factor of two. Keep the same man's exact identity, face, shirt, hands on the bottom corners of his cardboard shipping box, pose and lighting. Keep him centered, make him SMALL in the frame and put him in the LOWER half: the top of his hair must be 48 percent down the image. Cardboard box is centered at bottom 80% of frame and only 39 percent of total image width. The plain blank front of the box is rectangular and wide, parallel to the camera. Continue dark teal metal warehouse shelving uprights and shelves of cardboard boxes high above the subject by several levels of stacked boxes, in perspective receding to the left. Fill all of the space above with these dark warehouse shelves. Preserve single warm hanging lamp to his upper right by his face, with long cord into ceiling. Photorealistic seamless unified single original photo, no blur effects, no text, no graphics, no extra lights or other people. Keep same subtly smiling expression, don't modify proportions.
```

### almaz-full-carry.webp → almaz-full-carry-up.webp

```text
Only edit the man's right forearm at viewer left, bending it to give a thumbs up near his shoulder while he still looks into camera and carries the carton with his other hand supporting it from below. Keep the entire rest of photo pixel-perfect unchanged especially the face, cardboard box, backdrop, shelves, lighting, framing, resolution. The front box face must stay EXACTLY at x=350 to 680 and y=1130 to 1324 on the 1024 by 1536 frame. No zoom whatsoever.
```
