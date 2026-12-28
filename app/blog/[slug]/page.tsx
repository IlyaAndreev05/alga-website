import { WarehouseFilms } from '@/sections/S21';
import { Heading, Text } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { BlogPhoto } from '@/components/BlogPhoto';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { copy, posts } from '../posts';
import s from '../blog.module.css';
import { pageMetadata } from '@/config/search';

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => posts.map(({ slug }) => ({ slug }));
function find(slug: string) {
  return posts.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const p = find((await params).slug);
  return pageMetadata('/blog/' + p.slug + '/', p.title + ' | ' + copy.title, p.lead, p.photo);
}
export default async function Article({ params }: Props) {
  const p = find((await params).slug);
  const next = posts[(posts.indexOf(p) + 1) % posts.length];
  return (
    <article className={`wrap ${s.page}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: p.title,
            description: p.lead,
            inLanguage: 'ru',
            articleSection: p.tag,
            citation: p.sources?.map((source) => source.href),
            isPartOf: { '@type': 'Blog', name: copy.title },
          }).replace(/</g, '\\u003c'),
        }}
      />
      <Link href="/blog" className={s.back}>
        <ArrowLeft size="var(--icon-md)" aria-hidden />
        {copy.back}
      </Link>
      <header className={s.hero}>
        <BlogPhoto photo={p.photo} hero />
        <div>
          {!p.story && <span className="kicker">{p.tag}</span>}
          <Heading level={1}>{p.title}</Heading>
          {p.story && (
            <p>
              <em>{p.tag}</em>
            </p>
          )}
          <p>{p.lead}</p>
          {p.story ? <p>{p.story.introduction}</p> : <Text tone="small">{p.status}</Text>}
        </div>
      </header>
      {p.slug === 'sklad-kazan' && <WarehouseFilms />}
      <div className={s.body}>
        <nav aria-label={copy.contents}>
          <strong>{copy.contents}</strong>
          {p.sections.map(([title], i) => (
            <a key={title} href={'#part-' + i}>
              {title}
            </a>
          ))}
          {p.checks && <a href="#checklist">{copy.checklist}</a>}
          {p.sources && <a href="#sources">{copy.sources}</a>}
        </nav>
        <div>
          {p.sections.map(([title, ...paragraphs], i) => (
            <section id={'part-' + i} key={title}>
              <Heading level={2} className="lead">
                {title}
              </Heading>
              {paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {p.story && i === p.sections.length - 1 && (
                <>
                  <p>
                    <strong>{p.story.motto}</strong>
                  </p>
                  <p>{p.story.closing}</p>
                  <Text tone="small">
                    <em>{p.status}</em>
                  </Text>
                </>
              )}
            </section>
          ))}
          {p.checks && (
            <section id="checklist" className={s.checks}>
              <Heading level={2} className="lead">
                {copy.checklist}
              </Heading>
              {p.checks.map((item) => (
                <label key={item}>
                  <input className="ym-disable-keys" type="checkbox" />
                  {item}
                </label>
              ))}
            </section>
          )}
          {p.sources && (
            <section id="sources">
              <Heading level={2} className="lead">
                {copy.sources}
              </Heading>
              {p.sources.map((source) => (
                <a href={source.href} key={source.href}>
                  {source.name}
                  <ArrowUpRight size="var(--icon-sm)" aria-hidden />
                </a>
              ))}
            </section>
          )}
          <LinkButton variant="primary" href="/calculator">
            {copy.action}
          </LinkButton>
        </div>
      </div>
      <Link href={'/blog/' + next.slug} className={s.row}>
        <BlogPhoto photo={next.photo} />
        <div>
          <span className="kicker">{copy.next}</span>
          <Heading level={2} className="lead">
            {next.title}
          </Heading>
        </div>
        <ArrowUpRight size="var(--icon-lg)" aria-hidden />
      </Link>
    </article>
  );
}
