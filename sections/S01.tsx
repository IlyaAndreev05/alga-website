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
        style={{ '--photo': `url("${publicPath('/images/almaz.webp')}")` } as React.CSSProperties}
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
            <Image
              width={1536}
              height={1024}
              unoptimized
              src={publicPath('/images/almaz.webp')}
              className={styles.base}
              alt="Алмаз за упаковочным столом на складе АЛГА"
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
                '--desktop-up': `url("${publicPath('/images/almaz-up.webp')}")`,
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
