'use client';
import { Container, Heading, Section, Text } from '@/components/ui/Primitives';
import { Button } from '@/components/ui/Action';
import { copy } from '@/config/content/S19';

import { InputField } from '@/components/FormField';
import { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import styles from './S19.module.css';

const cells = Array.from({ length: 60 }, (_, i) => i);

export default function S19() {
  const [capacity, setCapacity] = useState('200');
  const [peak, setPeak] = useState(300);
  const [rangeEnd, setRangeEnd] = useState(500);
  const limit = Number(capacity);
  const valid = limit > 0;
  const packed = Math.min(peak, limit);
  const remaining = peak - packed;
  const filled = Math.round((packed / peak) * cells.length);

  return (
    <Section className="ym-hide-content" id="s19">
      <Container className={styles.grid}>
        <div className={styles.controls}>
          <Heading level={2}>{copy.title}</Heading>
          <p>{copy.intro}</p>
          <InputField
            label={copy.capacity}
            error={valid ? undefined : copy.error}
            className="ym-disable-keys"
            inputMode="numeric"
            maxLength={5}
            value={capacity}
            onChange={(event) => {
              if (/^\d*$/.test(event.target.value)) {
                setCapacity(event.target.value);
                setRangeEnd(Math.max(500, peak));
              }
            }}
          />
          <div>
            <label htmlFor="shift-peak" className={styles.row}>
              {copy.peak}
              <b>{peak}</b>
            </label>
            <input
              id="shift-peak"
              type="range"
              min={1}
              max={Math.max(rangeEnd, limit * 3, peak)}
              value={peak}
              onChange={(event) => setPeak(Number(event.target.value))}
              className={`ym-disable-keys ${styles.slider}`}
            />
          </div>
          <Button
            aria-describedby="shift-growth"
            onClick={() => {
              const next = Math.ceil(peak * 1.5);
              setRangeEnd(Math.max(rangeEnd, next));
              setPeak(next);
            }}
            disabled={peak >= 999999}
          >
            {copy.button}
            <TrendingUp aria-hidden size="var(--icon-md)" />
          </Button>
          <Text tone="small" id="shift-growth">
            {copy.scenario}
          </Text>
        </div>
        <div className={styles.sheet}>
          <div className={styles.chart} aria-hidden>
            {cells.map((index) => (
              <i
                key={index}
                className={!valid ? styles.empty : index < filled ? styles.done : styles.waiting}
              />
            ))}
          </div>
          <output className={styles.totals} aria-live="polite">
            <span>
              {copy.packed}
              <b className="display">{valid ? packed : '—'}</b>
            </span>
            <span>
              {copy.pending}
              <b className="display">{valid ? remaining : '—'}</b>
            </span>
          </output>
          <Text tone="small">{copy.note}</Text>
        </div>
      </Container>
    </Section>
  );
}
