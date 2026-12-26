import { Container, Heading, Section } from '@/components/ui/Primitives';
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
        style={
          { '--portrait-backdrop': `url("${publicPath('/images/carry.webp')}")` } as React.CSSProperties
        }
      >
        <Container data-intro="" className={styles.intro}>
          <Heading level={1}>
            {site.offer.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </Heading>
          <p className={styles.offerCaption}>{site.offerCaption}</p>
        </Container>
        <div data-stage="" className={styles.stage}>
          <picture>
            <source
              width={1122}
              height={1402}
              media="(max-width: 64rem)"
              srcSet={publicPath('/images/carry.webp')}
            />
            <Image
              width={1536}
              height={1024}
              unoptimized
              src={publicPath('/images/packing.webp')}
              className={styles.base}
              alt="Сотрудник склада рядом с коробкой"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <div
            className={`${styles.base} ${styles.approval}`}
            aria-hidden="true"
            style={
              {
                '--desktop-up': `url("${publicPath('/images/packing-up.webp')}")`,
                '--mobile-up': `url("${publicPath('/images/carry-up.webp')}")`,
              } as React.CSSProperties
            }
          />
          <div className={styles.contact}>
            <LeadForm source="hero" />
          </div>
        </div>
      </div>
    </Section>
  );
}
