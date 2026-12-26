'use client';
import { Container, Heading, Section, Text } from '@/components/ui/Primitives';
import { Button, IconButton } from '@/components/ui/Action';
import { t, routes } from '@/config/content/S17';
import { InputControl } from '@/components/FormField';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import ShipmentLift from './ShipmentLift';
import s from './S17.module.css';

export default function S17() {
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState(['12', '7', '5', '0']);
  const allocation = counts.slice(1).map(Number);
  const assigned = allocation.reduce((a, b) => a + b, 0);
  const remaining = Number(counts[0]) - assigned;
  const status = !Number(counts[0])
    ? t.empty
    : remaining === 0
      ? t.done
      : `${remaining < 0 ? t.over : t.left} · ${Math.abs(remaining)}`;
  function update(i: number, value: string) {
    if (/^\d{0,5}$/.test(value)) setCounts((old) => old.map((n, k) => (i === k ? value : n)));
  }
  return (
    <Section id="s17" className="ym-hide-content">
      <Container className={s.grid}>
        <div className={s.intro}>
          <Heading level={2}>{t.title}</Heading>
          <p>{t.copy}</p>
          <Button aria-controls="s17-controls" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? t.hide : t.button}
          </Button>
          <div hidden={!open} id="s17-controls" className={s.controls}>
            {[t.total, ...routes.map((r) => r.name)].map((name, i) => (
              <div className={s.row} key={name}>
                <label htmlFor={`box-${i}`}>{name}</label>
                <IconButton
                  aria-label={`${t.remove} · ${name}`}
                  disabled={!Number(counts[i])}
                  onClick={() => update(i, String(Number(counts[i]) - 1))}
                >
                  <Minus size="var(--icon-sm)" />
                </IconButton>
                <InputControl
                  className="ym-disable-keys"
                  id={`box-${i}`}
                  inputMode="numeric"
                  value={counts[i]}
                  onChange={(e) => update(i, e.target.value)}
                  onBlur={() => update(i, String(Number(counts[i])))}
                />
                <IconButton
                  aria-label={`${t.add} · ${name}`}
                  disabled={Number(counts[i]) === 99999}
                  onClick={() => update(i, String(Number(counts[i]) + 1))}
                >
                  <Plus size="var(--icon-sm)" />
                </IconButton>
              </div>
            ))}
          </div>
        </div>
        <figure className={s.map}>
          <span className="kicker">{t.caption}</span>
          <div className={s.destinations}>
            {routes.map(({ name }, i) => (
              <div key={name}>
                {name}
                <b>{allocation[i]}</b>
              </div>
            ))}
          </div>
          <svg viewBox="0 0 600 116" aria-hidden="true" fill="none">
            {routes.map(({ name, d, x }, i) => {
              const active = Boolean(allocation[i]);
              return (
                <g key={name}>
                  <path d={d} stroke="var(--line)" strokeWidth="4" />
                  <path
                    className={s.route}
                    d={d}
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={active ? 0 : 1}
                    strokeWidth="4"
                    stroke="var(--orange)"
                  />
                  <path
                    data-pulse=""
                    d={d}
                    pathLength="1"
                    strokeDasharray=".02 2"
                    strokeDashoffset=".04"
                    strokeWidth="10"
                    strokeLinecap="round"
                    stroke="var(--ink)"
                    opacity={active ? 1 : 0}
                  />
                  <circle cx={x} cy="12" r="10" fill={active ? 'var(--orange)' : 'var(--line)'} />
                </g>
              );
            })}
            <circle cx="300" cy="104" r="11" fill="var(--ink)" />
          </svg>
          <div className={s.origin}>{t.origin}</div>
          <ShipmentLift allocation={assigned ? allocation.join(',') : ''} />
          <figcaption>
            <strong aria-live="polite">{status}</strong>
            <Text tone="small">{t.note}</Text>
          </figcaption>
        </figure>
      </Container>
    </Section>
  );
}
