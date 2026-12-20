import { publicPath } from '@/lib/paths';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { copy, posts } from '../posts';
import s from '../blog.module.css';
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => posts.map(({ slug }) => ({ slug }));
function find(slug: string) {
  return posts.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const p = find((await params).slug);
  return { title: p.title + ' | ' + copy.title, description: p.lead, alternates:{canonical: '/blog/'+p.slug+'/'} };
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
        <ArrowLeft size={20} aria-hidden />
        {copy.back}
      </Link>
      <header className={s.hero}>
        <img src={publicPath('/images/' + p.photo + '.webp')} alt="" />
        <div>
          {!p.story && <span className="kicker">{p.tag}</span>}
          <h1>{p.title}</h1>
          {p.story && <p><em>{p.tag}</em></p>}
          <p>{p.lead}</p>
          {p.story ? <p>{p.story.introduction}</p> : <p className="small">{p.status}</p>}
        </div>
      </header>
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
              <h2 className="lead">{title}</h2>
              {paragraphs.map(text => <p key={text}>{text}</p>)}
              {p.story && i === p.sections.length - 1 && (
                <>
                  <p><strong>{p.story.motto}</strong></p>
                  <p>{p.story.closing}</p>
                  <p className="small"><em>{p.status}</em></p>
                </>
              )}
            </section>
          ))}
          {p.checks && (
            <section id="checklist" className={s.checks}>
              <h2 className="lead">{copy.checklist}</h2>
              {p.checks.map((item) => (
                <label key={item}>
                  <input type="checkbox" />
                  {item}
                </label>
              ))}
            </section>
          )}
          {p.sources && (
            <section id="sources">
              <h2 className="lead">{copy.sources}</h2>
              {p.sources.map((source) => (
                <a href={source.href} key={source.href}>
                  {source.name}
                  <ArrowUpRight size={18} aria-hidden />
                </a>
              ))}
            </section>
          )}
          <Link href="/calculator" data-cta="calculate" className="btn hot">
            {copy.action}
          </Link>
        </div>
      </div>
      <Link href={'/blog/' + next.slug} className={s.row}>
        <img src={publicPath('/images/' + next.photo + '.webp')} alt="" loading="lazy" />
        <div>
          <span className="kicker">{copy.next}</span>
          <h2 className="lead">{next.title}</h2>
        </div>
        <ArrowUpRight size={32} aria-hidden />
      </Link>
    </article>
  );
}
