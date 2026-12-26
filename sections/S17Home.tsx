'use client';

import { useEffect, useRef } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { IconButton, LinkButton } from '@/components/ui/Action';
import { contactPath } from '@/config/navigation';
import { homeGraph as t } from '@/config/content/S17';
import { logos } from '@/config/content/S17Logos';
import { mountLogisticsGraph } from './S17GraphMotion';
import s from './S17.module.css';
import graph from './S17Home.module.css';

const lanes = (['ozon', 'wb', 'market', 'other'] as const).map((id, index) => {
  const y = 55 + index * 104;
  return { id, y, path: `M99 211 H205 C292 211 289 ${y} 397 ${y} H462` };
});

function Conveyor() {
  return (
    <svg
      className={graph.svg}
      id="s17-route-graph"
      viewBox="0 0 655 430"
      aria-hidden="true"
      focusable="false"
      strokeLinejoin="round"
    >
      <defs>
        <g id="s17-box" stroke="var(--ink)" strokeWidth="2.5">
          <path fill="var(--art-front-light)" d="M-25-24L-13-36H27L15-24Z" />
          <path fill="var(--art-side-light)" d="M15-24L27-36V0L15 12Z" />
          <path fill="var(--cardboard)" d="M-25-24H15V12H-25Z" />
          <path fill="var(--orange)" stroke="none" d="M-11-25L-1-35H9L-1-25V-12H-11Z" />
          <path fill="var(--paper)" stroke="none" d="M-6-5h17V7H-6Z" />
          <path strokeWidth="7" strokeDasharray="1 1 2 2" d="M-4 1H9" />
        </g>
        <g id="s17-belts" fill="none">
          {lanes.map(({ id, path }) => (
            <path key={id} data-route={id} d={path} />
          ))}
        </g>
      </defs>
      <g stroke="var(--ink)" strokeWidth="4">
        <path d="M9 273V116L89 73L169 116V273Z" fill="var(--paper)" />
        <path d="M10 116L89 73L169 116" fill="none" strokeWidth="12" strokeLinecap="round" />
        <path d="M29 273V158H149V273Z" fill="var(--art-steel)" />
        <path d="M31 161H147V181H31Z" fill="var(--art-metal)" />
        <path d="M32 170H146" strokeWidth="2" />
        <text
          x="89"
          y="144"
          fontSize="36"
          fontWeight="900"
          textAnchor="middle"
          stroke="none"
          fill="var(--ink)"
        >
          АЛГА
        </text>
      </g>
      <g transform="translate(0 11)">
        <use href="#s17-belts" stroke="var(--ink)" strokeWidth="58" />
        <use href="#s17-belts" stroke="var(--art-steel)" strokeWidth="51" />
      </g>
      <use href="#s17-belts" stroke="var(--ink)" strokeWidth="58" />
      <use href="#s17-belts" stroke="var(--art-metal)" strokeWidth="51" />
      <use href="#s17-belts" stroke="var(--art-rail)" strokeWidth="43" strokeDasharray="4 10" />
      <path d="M166 182V133H190V184" fill="var(--orange)" stroke="var(--ink)" strokeWidth="4" />
      <use href="#s17-box" x="60" y="219" />
      {lanes.map(({ id, y }) => (
        <g key={id} data-market={id}>
          <rect x="463" y={y - 41} width="186" height="82" rx="14" className={graph.destination} />
          {id === 'ozon' || id === 'wb' ? (
            <image x="480" y={y - 23} width="150" height="46" href={logos[id].image} />
          ) : (
            <>
              {id === 'market' && (
                <image x="474" y={y - 21} width="42" height="42" href={logos.market.image} />
              )}
              <text
                x={id === 'market' ? 579 : 556}
                y={y - 4}
                textAnchor="middle"
                fontSize="25"
                fontWeight="700"
                fill="var(--ink)"
              >
                {t.markets[id][0]}
                <tspan x={id === 'market' ? 579 : 556} dy="26">
                  {t.markets[id][1]}
                </tspan>
              </text>
            </>
          )}
          <g className={graph.check} transform={`translate(633 ${y - 32})`}>
            <circle r="18" fill="var(--orange)" stroke="var(--ink)" strokeWidth="3" />
            <path d="M-9 0L-3 6L9-7" stroke="var(--ink)" strokeWidth="4" fill="none" />
          </g>
        </g>
      ))}
      {lanes.map(({ id, y }) => (
        <use key={id} data-parcel={id} href="#s17-box" transform={`translate(415 ${y})`} />
      ))}
      <g stroke="var(--ink)" strokeWidth="4">
        <path fill="var(--orange)" d="M144 258V157L166 133H191L167 157V258Z" />
        <path fill="none" d="M144 157H168" />
        <circle cx="156" cy="176" r="5" fill="var(--paper)" strokeWidth="2" />
        <path
          d="M166 158L190 134V206L166 235Z"
          fill="var(--orange)"
          stroke="var(--orange)"
          opacity=".16"
          data-scan=""
        />
      </g>
    </svg>
  );
}

export default function S17Home() {
  const board = useRef<HTMLElement>(null);
  useEffect(() => {
    if (board.current) return mountLogisticsGraph(board.current, t);
  }, []);

  return (
    <Section id="s17" className="ym-hide-content" aria-labelledby="s17-title">
      <Container className={s.grid}>
        <div className={s.intro}>
          <Heading level={2} id="s17-title">
            {t.title}
          </Heading>
          <p>{t.copy}</p>
          <LinkButton variant="primary" className={graph.cta} href={contactPath}>
            <span>{t.cta}</span>
            <ArrowRight aria-hidden="true" size="var(--icon-md)" />
          </LinkButton>
        </div>
        <figure ref={board} className={graph.board} data-s17-graph="" aria-label={t.graphLabel}>
          <Conveyor />
          <IconButton
            hidden
            className={graph.play}
            data-play=""
            aria-controls="s17-route-graph"
            aria-label={t.pause}
          >
            <Pause size="var(--icon-md)" aria-hidden="true" />
            <Play size="var(--icon-md)" aria-hidden="true" />
          </IconButton>
        </figure>
      </Container>
    </Section>
  );
}
