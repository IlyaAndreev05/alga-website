<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## АЛГА

- Работайте в develop. Не публикуйте сайт, не включайте аналитику, A/B-тестирование или приём заявок без отдельного поручения.
- До изменения интерфейса прочитайте DESIGN.md и ARCHITECTURE.md, найдите аналог в stories. Сохраните тексты, коммерческие условия, адреса, уникальную графику и альтернативный способ связи.
- Next.js App Router, строгий TypeScript, CSS Modules. Не добавляйте CSS-фреймворки. Серверные компоненты по умолчанию. Клиентские границы ставьте у интерактивных частей. Проверяйте очистку таймеров, слушателей и анимаций.
- Переиспользуйте компоненты из components/ui, FormField и LeadFields. Не создавайте локальный вариант кнопки или копию схемы формы. Используйте React Hook Form, Zod и общую маску контакта. Сохраняйте доступные имена, клавиатурное управление, фокус, сообщения об ошибках и reduced motion.
- В собственном CSS запрещены px, подмена корневого кегля и цвета вне app/tokens.css. Сначала ищите существующий токен. Не добавляйте одноразовый токен для обхода проверки. Inline-стили оставляйте для вычисляемой геометрии и динамических переменных. Исключения для иллюстраций документируйте. Изображения и видео сохраняют пропорции, обрезка требует проверки композиции.
- Для UI обновляйте истории и тесты. Перед сдачей запустите npm run check, браузерные и визуальные тесты и проверьте экспорт с префиксом. Не заменяйте эталонный снимок без просмотра различий. Не отключайте правила ради зелёной сборки. Обновляйте документацию вместе с API.
