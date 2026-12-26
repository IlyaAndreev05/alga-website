'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { contactPath } from '@/config/navigation';
import { destinations, home as t } from '@/config/content/S17';
import { logos } from '@/config/content/S17Logos';
import { publicPath } from '@/lib/paths';
import { site } from '@/config/site';
import s from './S17Home.module.css';

function DeliveryMap() {
  const map = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = map.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.dataset.entered = 'true';
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <figure ref={map} className={s.map}>
      <svg
        viewBox="0 0 800 510"
        role="img"
        aria-label={`Вы передаёте товар на склад АЛГА в Казани. Отсюда мы отправляем партии на склады маркетплейсов. Примеры направлений — ${destinations.map((d) => d.city).join(', ')}.`}
      >
        <defs>
          <marker
            id="shipping-arrow"
            orient="auto"
            markerUnits="userSpaceOnUse"
            markerWidth="52"
            markerHeight="24"
            refX="51"
            refY="12"
          >
            <path d="M0 0L24 12L0 24L5 12Z" fill="var(--orange)" />
          </marker>
        </defs>
        <image href={publicPath('/images/volga-regions.svg')} width="800" height="510" />
        <g fill="none" strokeWidth="5">
          <path d="M400 95V194" stroke="var(--paper)" className={s.inbound} />
          {destinations.map((d) => (
            <path
              key={d.city}
              d={d.path}
              markerEnd="url(#shipping-arrow)"
              stroke="var(--orange)"
              className={s.outbound}
            />
          ))}
        </g>
        <path d="M389 164L400 179L411 164" fill="none" stroke="var(--paper)" strokeWidth="6" />
        <g textAnchor="middle" fontSize="29" fontWeight="700">
          <rect x="280" y="33" width="240" height="65" rx="32" fill="var(--paper)" />
          <text x="400" y="76" fill="var(--ink)">
            Ваш товар
          </text>
          <svg
            x="339"
            y="185"
            width="122"
            height="108"
            viewBox="0 0 154 136"
            aria-label="Склад АЛГА"
            role="img"
          >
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

          <text x="365" y="326" fill="var(--paper)">
            Казань
          </text>
        </g>
        {destinations.map(({ city, x, y, caption }) => (
          <g key={city} transform={`translate(${x} ${y})`}>
            <path
              d="M-19 15V-5L0-17L19-5V15Z"
              fill="var(--orange)"
              stroke="var(--night)"
              strokeWidth="3"
            />
            <path d="M-10 15V1H10V15" fill="var(--night)" />
            <g
              fontSize="28"
              fill="var(--paper)"
              fontWeight="600"
              stroke="var(--night)"
              strokeWidth="5"
              paintOrder="stroke"
            >
              {caption && (
                <text x="-29" y="-35">
                  {caption}
                </text>
              )}
              <text
                x={x < 250 ? (caption ? 0 : -28) : 0}
                y={caption ? 50 : x < 250 ? 9 : 54}
                textAnchor={x < 250 ? (caption ? 'start' : 'end') : 'middle'}
              >
                {city}
              </text>
            </g>
          </g>
        ))}
        <g transform="translate(39 464)" fontSize="24" fill="var(--paper)">
          <path d="M0 0H44" stroke="var(--paper)" strokeWidth="5" />
          <text x="58" y="8">
            Приёмка
          </text>
          <path d="M232 0H276" stroke="var(--orange)" strokeWidth="5" />
          <text x="290" y="8">
            Отгрузка на маркетплейсы
          </text>
        </g>
      </svg>
      <figcaption>
        Примеры направлений из Казани. Адрес склада и дату отгрузки согласуем с вами.
      </figcaption>
    </figure>
  );
}
export default function S17Home() {
  const [selected, setSelected] = useState(0);
  const platform = t.platforms[selected];
  return (
    <Section id="s17" aria-labelledby="s17-title">
      <Container className={s.layout}>
        <Heading level={2} id="s17-title">
          {t.title}
        </Heading>
        <DeliveryMap />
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
