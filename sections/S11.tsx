'use client';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { Button } from '@/components/ui/Action';
import { ContactButton } from '@/components/ContactButton';
import { copy, issues } from '@/config/content/S11';

import { useState } from 'react';
import { Check } from 'lucide-react';
import styles from './S11.module.css';

export default function S11() {
  const [selected, setSelected] = useState([0]);
  const tasks = issues.filter((_, index) => selected.includes(index)).map(([, task]) => task);

  return (
    <Section id="s11" aria-labelledby="s11-title">
      <Container className={styles.layout}>
        <div>
          <Heading level={2} id="s11-title">
            {copy.title}
          </Heading>
          <p className={styles.intro}>{copy.intro}</p>
          <div className={styles.options} role="group" aria-label={copy.label}>
            {issues.map(([label], index) => (
              <Button
                variant="plain"
                key={label}

                aria-pressed={selected.includes(index)}
                onClick={() =>
                  setSelected((current) =>
                    current.includes(index) ? current.filter((id) => id !== index) : [...current, index],
                  )
                }
              >
                <Check size="var(--icon-sm)" aria-hidden />
                {label}
              </Button>
            ))}
          </div>
        </div>
        <div className={styles.sheet}>
          <Heading level={3}>{copy.plan}</Heading>
          <div aria-live="polite" aria-atomic="true" className={styles.tasks}>
            {tasks.length ? (
              tasks.map((task) => (
                <p key={task}>
                  <Check aria-hidden size="var(--icon-md)" />
                  {task}
                </p>
              ))
            ) : (
              <p>{copy.label}</p>
            )}
          </div>
          <ContactButton>{copy.action}</ContactButton>
        </div>
      </Container>
    </Section>
  );
}
