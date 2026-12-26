import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
if (base && !/^\/[a-zA-Z0-9_-]+$/.test(base)) throw new Error('Invalid project prefix');
const next = fileURLToPath(new URL('../node_modules/next/dist/bin/next', import.meta.url));
execFileSync(process.execPath, [next, 'build'], {
  env: { ...process.env, STATIC_EXPORT: '1', NEXT_PUBLIC_STATIC_EXPORT: '1' },
  stdio: 'inherit',
});

writeFileSync('out/.nojekyll', '');
// A static host cannot apply the server redirects from next.config.ts.
for (const [route, target] of Object.entries({
  articles: base + '/blog/',
  'articles/kak-vybrat-upakovku': base + '/blog/packing/',
  'site/a': base + '/',
  lk: 'https://app.mpfit.ru/',
})) {
  const dir = 'out/' + route;
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    dir + '/index.html',
    '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="robots" content="noindex">' +
      '<title>АЛГА</title><meta http-equiv="refresh" content="0;url=' +
      target +
      '">' +
      '<a href="' +
      target +
      '">Перейти</a></html>',
  );
}
