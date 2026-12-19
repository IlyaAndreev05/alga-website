import { ArrowLeft } from 'lucide-react';
import { publicPath } from '@/lib/paths';
import { legalLinks, operator } from '@/lib/siteInfo';
import s from './LegalPage.module.css';

type Page = {
  title: string;
  summary: string;
  sections: { title: string; paragraphs: string[] }[];
  sources: { href: string; text: string }[];
};

const labels = {
  home: 'На главную',
  operator: 'Оператор персональных данных',
  pending: 'Реквизиты оператора уточняются. Вы можете отказаться от аналитики и пользоваться сайтом без ограничений.',
  nav: 'Документы сайта',
  source: 'Подробнее',
};

export default function LegalPage({ path, page }: {
  path: (typeof legalLinks)[number]['path'];
  page: Page;
}) {
  return (
    <article className={`wrap ${s.page}`}>
      <a className={s.back} href={publicPath('/')}>
        <ArrowLeft size={18} aria-hidden /> {labels.home}
      </a>
      <h1>{page.title}</h1>
      <div className={s.grid}>
        <nav aria-label={labels.nav}>
          {legalLinks.map(link => (
            <a key={link.path} href={publicPath(link.path)} aria-current={path === link.path ? 'page' : undefined}>
              {link.text}
            </a>
          ))}
        </nav>
        <div className={s.body}>
          <p className={s.summary}>{page.summary}</p>
          <section>
            <h2>{labels.operator}</h2>
            {operator.confirmed && <p>{operator.name}</p>}
            {operator.address && <p>{operator.address}</p>}
            {operator.email && <a href={`mailto:${operator.email}`}>{operator.email}</a>}
            {!operator.confirmed && <p className="small">{labels.pending}</p>}
          </section>
          {page.sections.map(section => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs.map(p => <p key={p}>{p}</p>)}
            </section>
          ))}
          <section>
            <h2>{labels.source}</h2>
            {page.sources.map(({ href, text }) => (
              <p key={href}><a href={href} rel="noreferrer">{text}</a></p>
            ))}
          </section>
        </div>
      </div>
    </article>
  );
}
