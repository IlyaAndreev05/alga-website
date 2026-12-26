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

import { Truck } from './S10Scene';

const lanes = (['wb', 'ozon', 'market', 'other'] as const).map((id, index) => {
  const y = 124 + index * 154;
  return { id, y, path: `M122 355 H194 C318 355 294 ${y} 444 ${y} H575` };
});

type Destination = (typeof lanes)[number]['id'];

function Sign({ id }: { id: Destination }) {
  if (id === 'wb' || id === 'ozon')
    return <image x="10" y="-89" width="172" height="38" href={logos[id].image} />;
  return (
    <g stroke="none" fill="var(--ink)" fontWeight="700">
      {id === 'market' && <image x="9" y="-87" width="36" height="36" href={logos.market.image} />}
      <text textAnchor="middle" x={id === 'market' ? 113 : 96} y="-76" fontSize="21">
        {t.markets[id][0]}
        <tspan x={id === 'market' ? 113 : 96} dy="22">
          {t.markets[id][1]}
        </tspan>
      </text>
    </g>
  );
}

function Routes() {
  return (
    <svg
      className={graph.svg}
      id="s17-route-graph"
      viewBox="0 0 744 624"
      aria-hidden="true"
      focusable="false"
      stroke="var(--ink)"
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      <defs>
        <g id="s17-roads">
          {lanes.map(({ id, path }) => (
            <path key={id} data-route={id} d={path} />
          ))}
        </g>
        <g id="s17-door">
          <rect y="-46" width="61" height="46" fill="var(--art-steel)" />
          <path d="M1-45H60V-22H1Z" fill="var(--art-metal)" />
          <path d="M2-34H59" strokeWidth="2" />
          <path d="M-5-14V0M66-14V0" stroke="var(--orange)" strokeWidth="6" />
        </g>
        <g id="s17-tree">
          <path d="M0-61L-22-9H22Z" fill="var(--art-pine)" />
          <path d="M0-28V0M-12 0H12" />
        </g>
        <g id="s17-carton">
          <rect y="-32" width="41" height="32" fill="var(--cardboard)" strokeWidth="3" />
          <path d="M20-30V-19" stroke="var(--orange)" strokeWidth="9" strokeLinecap="butt" />
          <path d="M6-9h13" stroke="var(--paper)" strokeWidth="8" strokeLinecap="butt" />
        </g>
      </defs>
      <use href="#s17-roads" strokeWidth="40" />
      <use href="#s17-roads" strokeWidth="32" stroke="var(--art-steel)" />
      <use href="#s17-roads" stroke="var(--paper)" strokeDasharray="14 14" strokeLinecap="butt" />
      <use href="#s17-tree" x="203" y="165" />
      <use href="#s17-tree" x="240" y="176" />
      <use href="#s17-tree" x="172" y="541" />
      <use href="#s17-tree" x="207" y="535" />
      <use href="#s17-tree" x="245" y="548" />
      <g transform="translate(12 355)">
        <path d="M0 0V-153L98-186L196-153V0Z" fill="var(--paper)" />
        <path d="M-5-151L98-186L201-151" strokeWidth="12" />
        <text
          x="98"
          y="-95"
          fontSize="56"
          textAnchor="middle"
          fill="var(--ink)"
          fontWeight="900"
          stroke="none"
        >
          АЛГА
        </text>
        <use href="#s17-door" transform="translate(44) scale(1.75)" />
        <use href="#s17-carton" x="7" />
        <use href="#s17-carton" x="48" />
        <use href="#s17-carton" x="26" y="-32" />
        <path d="M-7 0H202" />
      </g>
      {lanes.map(({ id, y }) => (
        <g key={id} transform={`translate(534 ${y})`} data-market={id}>
          <path className={graph.destination} d="M0 0V-95L96-116L192-95V0Z" />
          <path d="M-4-95L96-116L196-95" strokeWidth="8" />
          <Sign id={id} />
          <use href="#s17-door" x="23" />
          <use href="#s17-door" x="108" />
          <path d="M-8 0H199" />
          <g className={graph.check} transform="translate(177 -95)">
            <circle r="19" fill="var(--orange)" />
            <path d="M-9 0L-3 6L9-7" />
          </g>
        </g>
      ))}
      <g data-truck="" transform="translate(357 288)">
        <ellipse rx="87" ry="8" stroke="none" fill="var(--ink)" opacity=".28" />
        <g transform="scale(.34) translate(-273 -333)" strokeWidth="8">
          <Truck />
        </g>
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
          <Routes />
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
