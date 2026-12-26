import { Container, Heading, Section } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { copy } from '@/config/content/S23';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import Image from 'next/image';
import { publicPath } from '@/lib/paths';
import { site } from '@/lib/siteInfo';
import s from './S23.module.css';

export default function S23() {
  return (
    <Section id="s23" aria-labelledby="stock-heading">
      <Container className={s.grid}>
        <div className={s.intro}>
          <Heading level={2} id="stock-heading">
            {copy.title}
          </Heading>
          <p>{copy.intro}</p>
          <div className={s.links}>
            <LinkButton href={site.account}>
              {copy.login}
              <ArrowUpRight size="var(--icon-md)" aria-hidden />
            </LinkButton>
            <a href={copy.source}>{copy.guide}</a>
          </div>
        </div>
        <figure className={s.screen}>
          <figcaption>
            <span>{copy.caption}</span>
            <a href={copy.homepage}>
              {copy.product}
              <ArrowUpRight size="var(--icon-sm)" aria-hidden />
            </a>
          </figcaption>
          <a href={publicPath(copy.image)} target="_blank" rel="noopener" aria-label={copy.zoom}>
            <Image
              unoptimized
              src={publicPath(copy.image)}
              alt={copy.alt}
              loading="lazy"
              width="1164"
              height="635"
            />
            <Maximize2 size="var(--icon-md)" aria-hidden />
          </a>
        </figure>
      </Container>
    </Section>
  );
}
