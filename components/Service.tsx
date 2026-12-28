import { Accordion, Container, Heading, Section } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { copy, services } from '@/config/content/Service';
import { pageMetadata } from '@/config/search';
import { publicPath } from '@/lib/paths';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import s from './Service.module.css';

type Route = keyof typeof services;

export function serviceMetadata(route: Route) {
  const page = services[route];
  return pageMetadata('/' + route + '/', page.title + copy.brand, page.intro);
}

export default function Service({ route, children }: { route: Route; children?: ReactNode }) {
  const page = services[route];
  const target =
    route === 'fbs' || route === 'storage'
      ? '/calculator/?scheme=FBS'
      : route === 'prices'
        ? '/calculator/'
        : page.task
          ? '/calculator/?scheme=FBO'
          : '/contacts';
  return (
    <>
      <Section className={s.hero}>
        <Container className={s.grid}>
          <div className={s.text}>
            <nav aria-label="Хлебные крошки" className={`kicker ${s.path}`}>
              <Link href="/">{copy.back}</Link>
              <ArrowRight size="var(--icon-sm)" aria-hidden />
              <span aria-current="page">{page.name}</span>
            </nav>
            <Heading level={1}>{page.title}</Heading>
            <p>{page.intro}</p>
            <LinkButton variant="primary" href={target}>
              {page.action}
              <ArrowUpRight size="var(--icon-lg)" aria-hidden />
            </LinkButton>
          </div>
          <div className={`${s.art} ${s[page.image]}`} aria-hidden>
            <Image
              src={publicPath(`/images/${page.image}.webp`)}
              alt=""
              fill
              sizes="(max-width: 50rem) 92vw, 43vw"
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
        </Container>
      </Section>
      <Section className={s.guide}>
        <Container className={s.grid}>
          <Heading level={2}>{page.heading}</Heading>
          <div>
            {page.rows.map(([heading, body], index) => (
              <Accordion
                key={heading}
                open={index === 0}
                title={
                  <>
                    {heading}
                    <Plus size="var(--icon-lg)" aria-hidden />
                  </>
                }
                summaryClassName="lead"
              >
                <p>{body}</p>
              </Accordion>
            ))}
          </div>
        </Container>
      </Section>
      {children}
      <nav className={`wrap ${s.links}`} aria-label={copy.more}>
        {Object.entries(services)
          .filter(([slug]) => slug !== route)
          .map(([slug, other]) => (
            <Link key={slug} href={'/' + slug}>
              {other.name}
              <ArrowUpRight size="var(--icon-sm)" aria-hidden />
            </Link>
          ))}
      </nav>
    </>
  );
}
