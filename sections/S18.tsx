'use client';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { Container, Heading, Section, Text } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { content, steps } from '@/config/content/S18';

import { useState } from 'react';
import styles from './S18.module.css';

function Order({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 285" aria-hidden="true" className={styles.scene}>
      <g stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round">
        <path d="M28 247H492V268H28Z" fill="var(--ink)" />
        {Array.from({ length: 19 }, (_, i) => (
          <circle key={i} cx={44 + i * 24} cy="257" r="7" fill="var(--milk)" />
        ))}
        <g className={styles.parcel} transform={step === 3 ? 'translate(92 0)' : undefined}>
          <path
            opacity={step === 0 || step >= 2 ? 0 : 1}
            fill="var(--muted)"
            d="M135 141L171 86H349L385 141V245H135Z"
          />
          {['var(--paper)', 'var(--orange)'].map((fill, i) => (
            <g
              key={fill}
              className={styles.shirt}
              transform={
                step === 0
                  ? `translate(${i ? 355 : 165} 40) rotate(${i ? 9 : -9})`
                  : `translate(${i ? 297 : 218} ${step === 1 ? 61 : 135}) scale(.6)`
              }
            >
              <path
                fill={fill}
                d="M-29 0L-64 12L-96 67L-62 87L-51 68V181H51V68L62 87L96 67L64 12L29 0Q0 35 -29 0Z"
              />
              <path
                d="M-39 4Q0 54 39 4M-51 171H51M-90 58L-57 77M90 58L57 77"
                fill="none"
                strokeWidth="2"
              />
              <path d="M12 52H41V78L26 84L12 78Z" fill="none" />
            </g>
          ))}
          <g opacity={step === 0 ? 0 : 1} className={styles.label}>
            <path fill="var(--cardboard)" d="M135 141H385V245H135Z" />
            <path fill="var(--orange)" stroke="none" d="M242 143H278V243H242Z" />
            <g opacity={step >= 2 ? 1 : 0} className={styles.label}>
              <rect x="215" y="158" width="90" height="70" rx="4" fill="var(--paper)" />
              <path d="M226 172h35m-35 8h55m-55 10v26m6-26v26m4-26v26m9-26v26m4-26v26m6-26v26m7-26v26m5-26v26m9-26v26m5-26v26m8-26v26m4-26v26" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

export default function S18() {
  const [step, setStep] = useState(0);
  return (
    <Section id="s18" className={styles.section}>
      <Container className={styles.layout}>
        <header className={styles.intro}>
          <Heading level={2}>{content.title}</Heading>
          <p>{content.copy}</p>
        </header>
        <figure className={styles.figure}>
          <Order step={step} />
          <figcaption className="small">{content.order}</figcaption>
        </figure>
        <div className={styles.detail}>
          <ChoiceGroup
            className={styles.steps}
            label={content.stages}
            options={steps.map(([name]) => name)}
            value={step}
            onChange={setStep}
          />
          <p aria-live="polite">{steps[step][1]}</p>
          <Text tone="small">{content.timing}</Text>
          <LinkButton href="/fbs">{content.button}</LinkButton>
        </div>
      </Container>
    </Section>
  );
}
