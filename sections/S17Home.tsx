'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { contactPath } from '@/config/navigation';
import { home as t } from '@/config/content/S17';
import { logos } from '@/config/content/S17Logos';
import { publicPath } from '@/lib/paths';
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
        <div className={s.photo}>
          <Image
            src={publicPath('/images/' + platform.photo + '.webp')}
            alt={platform.alt}
            fill
            sizes="(max-width: 850px) 100vw, 45vw"
          />
        </div>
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
