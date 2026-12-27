import { Container, Heading, Section } from '@/components/ui/Primitives';
import { publicPath } from '@/lib/paths';
import styles from './S01.module.css';

import { site } from '@/config/site';
import LeadForm from '@/components/LeadForm';

const imagePath = (name: string) => publicPath(`/images/${name}`);
const image = (name: string) => `url("${imagePath(name)}")`;
const portraitMedia =
  '(((32rem < width < 47.5rem) and (orientation: portrait)) or ((47.5rem <= width <= 53rem) and (height >= 48rem)) or ((22rem < width <= 32rem) and (height > 34rem)) or ((width <= 22rem) and (height > 38rem)))';
const warehouse = 'hero-shelves.webp';
const photos = {
  '--warehouse': image(warehouse),
  '--landscape': image('almaz.webp'),
  '--landscape-mask': image('almaz-mask.svg'),
  '--landscape-approved': image('almaz-up.webp'),
  '--landscape-approved-mask': image('almaz-up-mask.svg'),
  '--portrait': image('almaz-carry.webp'),
  '--portrait-mask': image('almaz-carry-mask.svg'),
  '--portrait-approved': image('almaz-carry-up.webp'),
  '--portrait-approved-mask': image('almaz-carry-up-mask.svg'),
} as React.CSSProperties;

function Portrait() {
  return (
    <div
      className={styles.person}
      data-photo-layer="person"
      role="img"
      aria-label="Алмаз с коробкой на складе АЛГА"
    >
      {(['face', 'torso', 'box'] as const).map((part) => (
        <div className={`${styles.slice} ${styles[part]}`} data-photo-part={part} key={part}>
          <div className={styles.photo} />
          <div className={`${styles.photo} ${styles.approval}`} />
        </div>
      ))}
    </div>
  );
}

export default function S01() {
  return (
    <>
      <link rel="preload" as="image" href={imagePath(warehouse)} />
      {['almaz', 'almaz-up', 'almaz-carry', 'almaz-carry-up'].map((name) => (
        <link
          key={name}
          rel="preload"
          as="image"
          href={imagePath(`${name}.webp`)}
          media={name.startsWith('almaz-carry') ? portraitMedia : `not ${portraitMedia}`}
        />
      ))}
      <Section id="s01" className={styles.hero}>
        <div data-frame="" className={styles.frame} style={photos}>
          <Container data-intro="" className={styles.intro}>
            <Heading level={1}>
              {site.offer.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </Heading>
            <p className={styles.offerCaption}>{site.offerCaption}</p>
          </Container>
          <div data-stage="" className={styles.stage}>
            <div className={styles.warehouse} data-photo-layer="warehouse" aria-hidden="true" />
            <div data-lighting="" className={styles.lighting} aria-hidden="true" />
            <div className={styles.canvas}>
              <Portrait />
              <div id="hero-contact" tabIndex={-1} className={styles.contact}>
                <LeadForm source="hero" />
              </div>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
