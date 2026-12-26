'use client';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { Container, Heading, Section } from '@/components/ui/Primitives';

import { copy, stops } from '@/config/content/S10';

import Image from 'next/image';
import { useState } from 'react';
import styles from './S10.module.css';

export default function S10() {
  const [index, select] = useState(0);
  const stop = stops[index];

  return (
    <Section className={styles.section} id="s10">
      <Container className={styles.layout}>
        <Heading level={2}>{copy.title}</Heading>
        <div className={styles.story}>
          <div className={styles.photo}>
            {stops.map((item, i) => (
              <Image
                key={item.label}
                src={item.photo}
                alt=""
                fill
                sizes="(max-width: 47.5rem) 100vw, 42vw"
                style={{ objectPosition: item.position, opacity: index === i ? 1 : 0 }}
              />
            ))}
            <Heading level={3}>{copy.subject}</Heading>
          </div>
          <div className={styles.content}>
            <p>{copy.intro}</p>
            <ChoiceGroup
              className={styles.steps}
              label={copy.action}
              options={stops.map((item) => item.label)}
              value={index}
              onChange={select}
              controls="s10-detail"
            >
              <div
                className={styles.marker}
                aria-hidden="true"
                style={{ transform: `translateX(${index * 100}%)` }}
              >
                <svg viewBox="0 0 80 74">
                  <path fill="var(--cardboard)" d="M3 16 31 4l46 9v49L48 73 3 62Z" />
                  <path fill="var(--ink)" opacity=".23" d="M48 26 77 13v49L48 73Z" />
                  <path fill="var(--paper)" opacity=".36" d="M3 16 31 4l46 9-29 13Z" />
                  <path fill="var(--orange)" d="M20 20 48 7l12 2-29 13v16l-11-3Z" />
                  <path d="M56 35 71 29v15l-15 6Z" fill="var(--paper)" />
                  <path d="M59 37v9m2-10v9m3-10v9m1-9v9m3-10v9" stroke="var(--ink)" />
                </svg>
              </div>
            </ChoiceGroup>
            <p id="s10-detail" aria-live="polite" aria-atomic="true" className={styles.detail}>
              {stop.detail}
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
