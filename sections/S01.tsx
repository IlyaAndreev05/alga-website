import { Container, Heading, Section } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { publicPath } from '@/lib/paths';
import styles from './S01.module.css';

import { site } from '@/config/site';
import LeadForm from '@/components/LeadForm';
import Image from 'next/image';

export default function S01() {
  return (
    <Section id="s01" className={`${styles.hero} ${styles.main}`}>
      <div
        data-frame=""
        className={styles.frame}
        style={{ '--photo': `url("${publicPath('/images/almaz.webp')}")` } as React.CSSProperties}
      >
        <Container data-intro="" className={styles.intro}>
          <Heading level={1}>
            {site.offer.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </Heading>
          <p className={styles.offerCaption}>{site.offerCaption}</p>
          <LinkButton href="#hero-contact" variant="primary" className={styles.introAction}>
            Получить консультацию
          </LinkButton>
        </Container>
        <div data-stage="" className={styles.stage}>
          <picture>
            <source
              media="(width < 43.75rem), (max-width: 64rem) and (height >= 48rem)"
              width={1122}
              height={1402}
              srcSet={publicPath('/images/almaz-carry.webp')}
            />
            <Image
              width={1536}
              height={1024}
              unoptimized
              src={publicPath('/images/almaz.webp')}
              className={styles.base}
              alt="Алмаз с коробкой на складе АЛГА"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <picture>
            <source
              media="(width < 43.75rem), (max-width: 64rem) and (height >= 48rem)"
              width={1122}
              height={1402}
              srcSet={publicPath('/images/almaz-carry-up.webp')}
            />
            <Image
              width={1536}
              height={1024}
              unoptimized
              src={publicPath('/images/almaz-up.webp')}
              className={`${styles.base} ${styles.approval}`}
              alt=""
              loading="eager"
              fetchPriority="low"
            />
          </picture>
          <div id="hero-contact" tabIndex={-1} className={styles.contact}>
            <LeadForm source="hero" />
          </div>
        </div>
      </div>
    </Section>
  );
}
