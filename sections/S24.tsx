import { Container, Heading, Section, Text } from '@/components/ui/Primitives';
import { ContactButton } from '@/components/ContactButton';
import { tour } from '@/config/content/S24';

import { publicPath } from '@/lib/paths';
import Image from 'next/image';

import s from './S24.module.css';

export default function S24() {
  return (
    <Section id="s24" className={s.tour} aria-labelledby="tour-title">
      <Container className={s.layout}>
        <div className={s.intro}>
          <Heading level={2} id="tour-title">
            {tour.title}
          </Heading>
          <div className={s.photo}>
            <Image
              src={publicPath('/images/warehouse.webp')}
              fill
              sizes="(max-width: 47.5rem) 92vw, 48vw"
              alt={tour.photo}
            />
          </div>
        </div>
        <div className={s.pass}>
          <Heading level={3}>{tour.route}</Heading>
          <ol>
            {tour.stops.map(([name, description], i) => (
              <li key={name}>
                <span aria-hidden>{i + 1}</span>
                <div>
                  <strong>{name}</strong>
                  <Text tone="small">{description}</Text>
                </div>
              </li>
            ))}
          </ol>
          <ContactButton>{tour.action}</ContactButton>
        </div>
      </Container>
    </Section>
  );
}
