'use client';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { Button } from '@/components/ui/Action';
import { ContactButton } from '@/components/ContactButton';
import { title, ask, topics } from '@/config/content/S30';

import { memo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from './S30.module.css';

// Keep the grain anchored to the top while the board reveals more of its face.
const Grain = memo(function Grain({ index }: { index: number }) {
  const knot = index % 2 ? 690 : 210 + index * 35;
  return (
    <svg className={styles.grain} viewBox="0 0 950 300" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 42 }, (_, j) => {
        const y = 7.2 * j;
        const bend = Math.round((j > 9 ? 28 : -28) * Math.exp(-Math.abs(j - 9) * 0.19));
        const wave = Math.round(8 * Math.sin(index + j));
        return (
          <path
            key={j}
            d={`M0 ${y} Q${knot / 2} ${y + wave} ${knot - 131} ${y}
              C${knot - 50} ${y} ${knot - 23} ${y + bend} ${knot + 16} ${y + bend}
              S${knot + 135} ${y - 4} 950 ${y - wave}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={0.7 + (j % 3) * 0.45}
            opacity={(7 + ((index * 5 + j * 3) % 11)) / 100}
          />
        );
      })}
      <ellipse cx={knot + 15} cy="65" rx="26" ry="9" fill="currentColor" opacity=".17" />
      <ellipse cx={knot + 21} cy="64" rx="12" ry="5" fill="currentColor" opacity=".14" />
    </svg>
  );
});

export default function S30() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <Section id="s30" aria-labelledby="faq-title">
      <Container className={styles.layout}>
        <Heading level={2} id="faq-title">
          {title}
        </Heading>
        <div className={styles.pallet}>
          {topics.map(([question, answer], i) => {
            const open = active === i;
            return (
              <div key={question} className={styles.board}>
                <Grain index={i} />
                <Heading level={3}>
                  <Button
                    variant="plain"

                    data-goal={open ? undefined : 'faq_open'}
                    aria-expanded={open}
                    aria-controls={`faq-${i}`}
                    onClick={() => setActive(open ? null : i)}
                  >
                    {question}
                    <ChevronDown className={styles.chevron} aria-hidden="true" />
                  </Button>
                </Heading>
                <div id={`faq-${i}`} className={styles.answer} aria-hidden={!open}>
                  <div>
                    <p>{answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <ContactButton>{ask}</ContactButton>
      </Container>
    </Section>
  );
}
