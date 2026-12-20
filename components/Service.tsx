import { LeadForm } from '@/components/LeadForm';
import { leadsEnabled } from '@/config/forms';
import { publicPath } from '@/lib/paths';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import s from './Service.module.css';

import { services, serviceUI as copy, targets } from '@/config/content';
type Route = keyof typeof services;

export function serviceMetadata(route: Route) {
  const page = services[route];
  return { title: page.title + copy.brand, description: page.intro, alternates: { canonical: '/' + route + '/' } };
}

export default function Service({ route, children }: { route: Route; children?: ReactNode }) {
  const page = services[route];
  const target = targets[route];
  return (
    <>
      <section data-section={route} className={`section ${s.hero}`}>
        <div className={`wrap ${s.grid}`}>
          <div className={s.text}>
            <div className={`kicker ${s.path}`}>
              <Link href="/">{copy.back}</Link>
              <ArrowRight size={16} aria-hidden />
              {page.name}
            </div>
            <h1>{page.title}</h1>
            <p>{page.intro}</p>
            <Link className="btn hot" href={target} data-cta={route === 'documents' ? 'contact' : 'calculate'}>
              {page.action}
              <ArrowUpRight aria-hidden />
            </Link>
          </div>
          <div className={`${s.art} ${s[page.image]}`} aria-hidden>
            <Image
              src={publicPath(`/images/${page.image}.webp`)}
              alt=""
              fill
              sizes="(max-width: 800px) 92vw, 43vw"
              unoptimized
              preload
            />
            <div className={s.label}>
              <span className="kicker">
                {copy.home} / {copy.location}
              </span>
              <strong className="lead">{page.name}</strong>
            </div>
          </div>
        </div>
      </section>
      <section data-faq className={`section ${s.guide}`}>
        <div className={`wrap ${s.grid}`}>
          <h2>{page.heading}</h2>
          <div>
            {page.rows.map(([heading, body], index) => (
              <details key={heading} open={index === 0}>
                <summary className="lead">
                  {heading}
                  <Plus aria-hidden />
                </summary>
                <p>{body}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      {children}
      {leadsEnabled && route !== 'documents' && route !== 'prices' && (
        <div className="wrap">
          <LeadForm formId={route==='fbo'||route==='packing'?route:'service'} service={route==='fbo'||route==='fbs'?route.toUpperCase():page.name}/>
        </div>
      )}
      <nav className={`wrap ${s.links}`} aria-label={copy.more}>
        {Object.entries(services)
          .filter(([slug]) => slug !== route)
          .map(([slug, other]) => (
            <Link key={slug} href={'/' + slug}>
              {other.name}
              <ArrowUpRight size={18} aria-hidden />
            </Link>
          ))}
      </nav>
    </>
  );
}
