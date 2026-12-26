import { MapLinks } from '@/components/MapLinks';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { ArrowRight } from 'lucide-react';
import { site } from '@/config/site';
import { arrival as copy } from '@/config/navigation';
import styles from './S31.module.css';

export default function S31() {
  return (
    <Section id="s31" aria-labelledby="s31-title">
      <Container className={styles.grid}>
        <div className={styles.copy}>
          <Heading level={2} id="s31-title">
            {copy.locationTitle}
          </Heading>
          <p>
            {site.postalCode}, {site.address}
          </p>
          <MapLinks />
          <LinkButton href="/contacts">
            {copy.locationCta}
            <ArrowRight aria-hidden size="var(--icon-md)" />
          </LinkButton>
        </div>
        <figure>
          <div className={styles.scene}>
            <svg preserveAspectRatio="xMidYMin meet" viewBox="0 0 640 360" aria-hidden="true">
              <rect width="640" height="360" fill="var(--milk)" />
              <circle cx="465" cy="142" r="127" fill="var(--orange)" />
              <path
                d="M0 234h56v-35h16v35h46v-13h34v37h293v-60h92v33h45v-74h20v74h38v129H0Z"
                fill="var(--cardboard)"
              />
              <path d="M0 264h640v96H0z" fill="var(--ink)" />
              <path d="M0 304h640" stroke="var(--milk)" strokeWidth="5" strokeDasharray="64 36" />
              <g transform="rotate(-5 310 160)" fill="var(--ink)">
                <path d="M155 196h13v175h-13zM450 196h13v175h-13z" />
                <rect x="68" y="85" width="495" height="132" rx="12" />
                <rect
                  x="68"
                  y="77"
                  width="495"
                  height="132"
                  rx="12"
                  stroke="var(--ink)"
                  strokeWidth="5"
                  fill="var(--paper)"
                />
                <text
                  transform="translate(315 166) scale(2.4)"
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fontWeight="700"
                  textLength="169"
                  lengthAdjust="spacingAndGlyphs"
                  fontSize="var(--sub)"
                >
                  {copy.sign}
                </text>
              </g>
            </svg>
          </div>
        </figure>
      </Container>
    </Section>
  );
}
