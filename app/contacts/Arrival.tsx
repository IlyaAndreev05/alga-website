'use client';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { MapLinks } from '@/components/MapLinks';
import { Container, Heading, Section, Text } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';

import { useState } from 'react';
import { Car, Mail, Phone, Truck } from 'lucide-react';
import { site } from '@/config/site';
import { arrival as copy, navigation } from '@/config/navigation';
import styles from './arrival.module.css';

const icons = [Car, Truck] as const;

export default function Arrival() {
  const [vehicle, select] = useState(0);
  const selected = copy.vehicles[vehicle] ?? copy.vehicles[0];
  return (
    <>
      <Section>
        <Container className={styles.grid}>
          <div className={styles.intro}>
            <div className="kicker">{copy.label}</div>
            <Heading level={1}>{copy.title}</Heading>
            <p>{copy.intro}</p>
            <div className={styles.contacts}>
              <p>
                <strong>
                  {site.contactTitle} · {site.manager}
                </strong>
              </p>
              <Text tone="small">
                {site.hours} {navigation.cityTime}, {site.schedule}
              </Text>
              <LinkButton variant="primary" href={site.phoneHref}>
                <Phone aria-hidden size="var(--icon-md)" />
                {site.phone}
              </LinkButton>
              <p>{site.maxContact}</p>
              <a className={styles.email} href={`mailto:${site.email}`}>
                <Mail aria-hidden size="var(--icon-md)" />
                {site.email}
              </a>
            </div>
          </div>
          <figure>
            <div className={styles.map}>
              <span className="small">{copy.preview}</span>
            </div>
            <figcaption className={styles.caption}>
              <strong className="kicker">{copy.address}</strong>
              <p>
                {site.postalCode}, {site.address}
              </p>
              <MapLinks />
            </figcaption>
          </figure>
        </Container>
      </Section>
      <Section className={styles.driver}>
        <Container className={styles.grid}>
          <div className={styles.intro}>
            <Heading level={2}>{copy.driver}</Heading>
            <ChoiceGroup
              className={styles.options}
              label={copy.vehicle}
              options={copy.vehicles.map(({ title }) => title)}
              value={vehicle}
              onChange={select}
              icons={icons.map((Icon) => (
                <Icon key={Icon.displayName} size="var(--icon-md)" aria-hidden />
              ))}
            />
          </div>
          <ol className={styles.steps} aria-live="polite" aria-atomic="true">
            {selected.questions.map((question, i) => (
              <li key={question}>
                <strong className="kicker">{copy.steps[i]}</strong>
                <p>{question}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>
    </>
  );
}
