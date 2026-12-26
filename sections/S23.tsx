import { Container, Heading, Section } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { copy } from '@/config/content/S23';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { publicPath } from '@/lib/paths';
import { site } from '@/lib/siteInfo';
import s from './S23.module.css';

export default function S23() {
  const screenshot = publicPath(copy.image);
  return (
    <Section id="s23" className={s.stock} aria-labelledby="stock-heading">
      <Container>
        <div className={s.intro}>
          <Heading level={2} id="stock-heading">
            {copy.title}
          </Heading>
          <div className={s.info}>
            <p>
              {copy.intro} <a href={copy.homepage}>{copy.product}</a> {copy.description}
            </p>
            <div className={s.links}>
              <LinkButton href={site.account}>
                {copy.login}
                <ArrowUpRight size="var(--icon-md)" aria-hidden />
              </LinkButton>
              <a href={copy.source}>{copy.guide}</a>
            </div>
          </div>
        </div>
        <div className={s.scene}>
          <a
            className={s.laptop}
            href={screenshot}
            target="_blank"
            rel="noopener"
            aria-label={copy.zoom}
          >
            <span className={s.lid}>
              <Image
                unoptimized
                src={screenshot}
                alt={copy.alt}
                loading="lazy"
                width={1164}
                height={635}
              />
            </span>
            <span className={s.base} aria-hidden="true">
              <span className={s.keyboard} />
              <span className={s.trackpad} />
              <span className={s.edge} />
            </span>
          </a>
        </div>
      </Container>
    </Section>
  );
}
