import { Heading, Text } from '@/components/ui/Primitives';
import { labels } from '@/config/content/LegalPage';
import { ArrowLeft } from 'lucide-react';
import { publicPath } from '@/lib/paths';
import { legalLinks, operator } from '@/lib/siteInfo';
import { site } from '@/config/site';
import s from './LegalPage.module.css';

type Page = {
  title: string;
  summary: string;
  sections: { title: string; paragraphs: string[] }[];
  sources: { href: string; text: string }[];
};

export default function LegalPage({
  path,
  page,
}: {
  path: (typeof legalLinks)[number]['path'];
  page: Page;
}) {
  return (
    <article className={`wrap ${s.page}`}>
      <a className={s.back} href={publicPath('/')}>
        <ArrowLeft size="var(--icon-sm)" aria-hidden /> {labels.home}
      </a>
      <Heading level={1}>{page.title}</Heading>
      <div className={s.grid}>
        <nav aria-label={labels.nav}>
          {legalLinks.map((link) => (
            <a
              key={link.path}
              href={publicPath(link.path)}
              aria-current={path === link.path ? 'page' : undefined}
            >
              {link.text}
            </a>
          ))}
        </nav>
        <div className={s.body}>
          <p className={s.summary}>{page.summary}</p>
          <section>
            <Heading level={2}>{labels.operator}</Heading>
            {operator.confirmed && <p>{operator.name}</p>}
            {operator.address && <p>{operator.address}</p>}
            {operator.email && <a href={`mailto:${operator.email}`}>{operator.email}</a>}
            {!operator.confirmed && <Text tone="small">{labels.pending}</Text>}
            {path !== '/cookies' && (
              <p>
                <a
                  href={`mailto:${operator.email || site.email}?subject=${encodeURIComponent('Отзыв согласия')}`}
                  rel="noreferrer"
                >
                  Написать об отзыве согласия на обработку заявки
                </a>
              </p>
            )}
          </section>
          {page.sections.map((section) => (
            <section key={section.title}>
              <Heading level={2}>{section.title}</Heading>
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>
          ))}
          <section>
            <Heading level={2}>{labels.source}</Heading>
            {page.sources.map(({ href, text }) => (
              <p key={href}>
                <a href={href} rel="noreferrer">
                  {text}
                </a>
              </p>
            ))}
          </section>
        </div>
      </div>
    </article>
  );
}
