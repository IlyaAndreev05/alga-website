import { publicPages } from '@/config/publicPages';
import { metadata } from '@/config/content/layout';

export const dynamic = 'force-static';

export function GET() {
  const links = publicPages.map(({ title, url }) => '- [' + title + '](' + url + ')');
  const body = [
    '# ' + metadata.title,
    '',
    '> ' + metadata.description,
    '',
    '## Страницы и статьи',
    '',
    ...links,
    '',
  ];
  return new Response(body.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
