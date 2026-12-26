'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { contactPath } from '@/config/navigation';
import { home as t } from '@/config/content/S17';
import { logos } from '@/config/content/S17Logos';
import { site } from '@/config/site';
import s from './S17Home.module.css';

export default function S17Home() {
  const [selected, setSelected] = useState(0);
  const platform = t.platforms[selected];
  return (
    <Section id="s17" aria-labelledby="s17-title">
      <Container className={s.layout}>
        <Heading level={2} id="s17-title">
          {t.title}
        </Heading>
        <fieldset className={s.choices}>
          <legend>{t.label}</legend>
          <div className={s.options}>
            <svg
              className={s.edges}
              viewBox="0 0 500 380"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden
            >
              {[
                'M250 190H150Q110 190 110 150V45',
                'M250 190H350Q390 190 390 150V45',
                'M250 190H150Q110 190 110 230V335',
                'M250 190H350Q390 190 390 230V335',
              ].map((d, i) => (
                <path key={d} d={d} strokeWidth="4" data-active={i === selected} />
              ))}
            </svg>
            <svg className={s.hub} viewBox="0 0 154 136" aria-label="Склад АЛГА" role="img">
              <path
                d="M7 126V42L77 9L147 42V126Z"
                fill="var(--paper)"
                stroke="var(--ink)"
                strokeWidth="5"
              />
              <path
                d="M3 42L77 6L151 42"
                stroke="var(--orange)"
                strokeWidth="9"
                strokeLinejoin="round"
                fill="none"
              />
              <text x="77" y="65" textAnchor="middle" fill="var(--ink)" fontWeight="800" fontSize="32">
                {site.brand}
              </text>
              <path d="M32 126V75H122V126Z" fill="var(--ink)" />
              <path d="M36 82H118M36 90H118" stroke="var(--muted)" strokeWidth="4" />
              {[43, 80].map((x) => (
                <g key={x}>
                  <rect x={x} y="98" width="31" height="25" fill="var(--orange)" />
                  <path d={`M${x + 15} 98v10`} stroke="var(--paper)" strokeWidth="6" />
                </g>
              ))}
            </svg>
            {t.platforms.map(({ id, name }, index) => (
              <label key={id}>
                <input
                  type="radio"
                  name="s17-market"
                  value={id}
                  checked={selected === index}
                  aria-label={name}
                  aria-controls="s17-instructions"
                  onChange={() => setSelected(index)}
                />
                {id !== 'other' && (
                  <Image
                    unoptimized
                    src={logos[id].image}
                    alt=""
                    width={id === 'market' ? 32 : 146}
                    height={32}
                    className={id === 'market' ? s.symbol : s.logo}
                  />
                )}
                {(id === 'market' || id === 'other') && <span>{name}</span>}
              </label>
            ))}
          </div>
        </fieldset>
        <dl id="s17-instructions" className={s.details} aria-live="polite" aria-atomic="true">
          <dt>{t.seller}</dt>
          <dd>{platform.seller}</dd>
          <dt>{t.warehouse}</dt>
          <dd>{platform.warehouse}</dd>
        </dl>
        <LinkButton variant="primary" className={s.cta} href={contactPath}>
          {t.cta}
          <ArrowRight aria-hidden size="var(--icon-md)" />
        </LinkButton>
      </Container>
    </Section>
  );
}
