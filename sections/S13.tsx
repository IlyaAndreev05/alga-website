'use client';
import { Container, Heading, Section, Text } from '@/components/ui/Primitives';
import { Button } from '@/components/ui/Action';
import { topic, title, example, label, steps } from '@/config/content/S13';

import { useState } from 'react';
import { ArrowRight, RotateCcw, Barcode, Shirt } from 'lucide-react';
import styles from './S13.module.css';

const slots = Array.from({ length: 100 }, (_, i) => i);

export default function S13() {
  const [step, setStep] = useState(0);
  const current = steps[step];
  const last = step === steps.length - 1;
  return (
    <Section id="s13" aria-labelledby="s13-heading">
      <Container className={styles.layout}>
        <div className={styles.heading}>
          <Text tone="kicker">{topic}</Text>
          <Heading level={2} id="s13-heading">
            {title}
          </Heading>
        </div>
        <figure className={styles.stage}>
          <figcaption className="kicker">{example}</figcaption>
          <div className={styles.box} data-open={step > 0} aria-hidden="true">
            {slots.map((i) =>
              i >= 98 ? (
                <span key={i} className={styles.missing} />
              ) : (
                <Shirt key={i} className={last && i === 46 ? styles.mismatch : undefined} />
              ),
            )}
            <div className={styles.lid}>
              <div className={styles.sticker}>
                <strong>{label}</strong>
                <Barcode size={50} strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </figure>
        <div className={styles.controls}>
          <div aria-live="polite" aria-atomic="true">
            <Heading level={3}>{current.count}</Heading>
            <p>{current.copy}</p>
          </div>
          <Button onClick={() => setStep(last ? 0 : step + 1)}>
            {current.button}
            {last ? (
              <RotateCcw size="var(--icon-md)" aria-hidden />
            ) : (
              <ArrowRight size="var(--icon-md)" aria-hidden />
            )}
          </Button>
        </div>
      </Container>
    </Section>
  );
}
