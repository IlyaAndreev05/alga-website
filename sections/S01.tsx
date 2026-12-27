import LeadForm from '@/components/LeadForm';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { site } from '@/config/site';
import { publicPath } from '@/lib/paths';
import styles from './S01.module.css';

const imagePath = (name: string) => publicPath(`/images/${name}`);
const image = (name: string) => `url("${imagePath(name)}")`;
const portraitMedia =
  '((max-aspect-ratio: 4/5) or ((32rem < width < 47.5rem) and (orientation: portrait)) or ((47.5rem <= width <= 53rem) and (height >= 48rem)) or ((22rem < width <= 32rem) and (height > 34rem)) or ((width <= 22rem) and (height > 38rem)))';
const photos = {
  '--landscape': image('almaz-full.webp'),
  '--landscape-approved': image('almaz-full-up.webp'),
  '--portrait': image('almaz-full-carry.webp'),
  '--portrait-approved': image('almaz-full-carry-up.webp'),
} as React.CSSProperties;

export default function S01() {
  return (
    <>
      {['almaz-full', 'almaz-full-up', 'almaz-full-carry', 'almaz-full-carry-up'].map((name) => (
        <link
          key={name}
          rel="preload"
          as="image"
          href={imagePath(`${name}.webp`)}
          fetchPriority={name.endsWith('-up') ? 'low' : 'high'}

          media={
            name.endsWith('-up')
              ? undefined
              : name.startsWith('almaz-full-carry')
                ? portraitMedia
                : `not ${portraitMedia}`
          }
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
            <div className={styles.canvas}>
              <div
                className={styles.person}
                data-photo-layer="person"
                role="img"
                aria-label="Алмаз с коробкой на складе АЛГА"
              >
                <div className={styles.photo} />
              </div>
              <div data-lighting="" className={styles.lighting} aria-hidden="true" />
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
