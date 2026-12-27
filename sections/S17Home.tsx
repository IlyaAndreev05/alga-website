'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { IconButton, LinkButton } from '@/components/ui/Action';
import { contactPath } from '@/config/navigation';
import { home as t } from '@/config/content/S17';
import { logos } from '@/config/content/S17Logos';
import { site } from '@/config/site';
import { Person } from './S10Scene';
import s from './S17Home.module.css';

const destinations = [
  { id: 'ozon', name: 'Ozon', y: 58 },
  { id: 'wb', name: 'Wildberries', y: 174 },
  { id: 'market', name: 'Яндекс Маркет', y: 290 },
  { id: 'other', name: 'Другие площадки', y: 406 },
] as const;
type Destination = (typeof destinations)[number];

function Depot({ destination }: { destination?: Destination }) {
  const market = destination?.id;
  return (
    <g>
      <rect x="-111" y="-62" width="222" height="124" rx="4" fill="var(--paper)" />
      <path d="M-120-62H120" stroke={market ? 'var(--ink)' : 'var(--orange)'} strokeWidth="9" />
      {market === 'ozon' || market === 'wb' ? (
        <image href={logos[market].image} x="-96" y="-48" width="192" height="35" />
      ) : market === 'market' ? (
        <g>
          <image href={logos.market.image} x="-97" y="-49" width="38" height="38" />
          <text x="-52" y="-23" fill="var(--ink)" stroke="none" fontSize="21" fontWeight="800">
            Яндекс Маркет
          </text>
        </g>
      ) : (
        <text
          y={market ? -22 : -13}
          textAnchor="middle"
          stroke="none"
          fill="var(--ink)"
          fontSize={market ? 24 : 50}
          fontWeight="800"
        >
          {destination?.name ?? site.brand}
        </text>
      )}
      <path d="M-55 62V5H55V62Z" fill="var(--ink)" />
      <path d="M-50 17H50M-50 29H50M-50 41H50" stroke="var(--art-rail)" strokeWidth="4" />
      <path d="M-116 62H116" strokeWidth="6" />
    </g>
  );
}

const incoming = 'M134 232H225';
const outgoing = destinations.map(({ y }) => `M455 232C530 232 524 ${y} 621 ${y}`);

function Shipment({ path, arrival = false }: { path: string; arrival?: boolean }) {
  return (
    <g opacity="0">
      <animateMotion
        path={path}
        dur="4.6667s"
        repeatCount="indefinite"
        keyPoints="0;0;1;1"
        keyTimes={arrival ? '0;0.04;0.38;1' : '0;0.49;0.90;1'}
        calcMode="linear"
      />
      <animate
        attributeName="opacity"
        values={arrival ? '0;1;1;0;0' : '0;0;1;1;0;0'}
        keyTimes={arrival ? '0;0.04;0.34;0.39;1' : '0;0.46;0.50;0.88;0.94;1'}
        dur="4.6667s"
        repeatCount="indefinite"
      />
      <g transform="translate(-25 -16)" strokeWidth="3">
        <rect x="0" y="0" width="32" height="23" rx="3" fill="var(--paper)" />
        <path d="M32 6H42L50 15V23H32Z" fill="var(--orange)" />
        <path d="M37 9H41L46 15H37Z" fill="var(--paper)" />
        <circle cx="10" cy="24" r="5" fill="var(--ink)" />
        <circle cx="40" cy="24" r="5" fill="var(--ink)" />
      </g>
    </g>
  );
}

export default function S17Home() {
  const arrowId = useId();
  const svg = useRef<SVGSVGElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const scene = svg.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    function sync() {
      setReduced(motion.matches);
      if (!visible || paused || motion.matches || document.hidden) scene.pauseAnimations();
      else scene.unpauseAnimations();
      if (motion.matches) scene.setCurrentTime(4.9 / 1.5);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    scene.pauseAnimations();
    observer.observe(scene);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [paused]);
  return (
    <Section id="s17" aria-labelledby="s17-title">
      <Container className={s.layout}>
        <div className={s.intro}>
          <Heading level={2} id="s17-title">
            {t.title}
          </Heading>
          <p>{t.copy}</p>
          <LinkButton href={contactPath}>
            {t.cta}
            <ArrowRight size="var(--icon-md)" aria-hidden />
          </LinkButton>
        </div>
        <div className={s.scene}>
          <svg
            ref={svg}
            role="img"
            aria-label={t.description}
            viewBox="-18 0 832 464"
            stroke="var(--ink)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          >
            <defs>
              <marker
                id={arrowId}
                viewBox="0 0 12 12"
                refX="10"
                refY="6"
                markerWidth="16"
                markerHeight="16"
                markerUnits="userSpaceOnUse"
                orient="auto"
              >
                <path d="M2 2L10 6L2 10" stroke="var(--orange)" strokeWidth="2.5" />
              </marker>
            </defs>
            <circle cx="340" cy="232" r="117" fill="var(--art-desk)" stroke="none" />
            <g stroke="var(--orange)" strokeDasharray="7 9" strokeWidth="4">
              {[incoming, ...outgoing].map((path) => (
                <path key={path} d={path} markerEnd={`url(#${arrowId})`} />
              ))}
            </g>
            <g transform="translate(66 172) scale(.8)">
              <Person />
              <path d="M-63 128H63" strokeWidth="6" />
            </g>
            <text
              x="68"
              y="310"
              textAnchor="middle"
              stroke="none"
              fill="var(--ink)"
              fontSize="24"
              fontWeight="700"
            >
              Селлер (вы)
            </text>
            <g transform="translate(340 232)">
              <Depot />
            </g>
            {destinations.map((destination) => (
              <g key={destination.id} transform={`translate(712 ${destination.y}) scale(.76)`}>
                <Depot destination={destination} />
              </g>
            ))}
            <Shipment path={incoming} arrival />
            {outgoing.map((path) => (
              <Shipment key={path} path={path} />
            ))}
          </svg>
          {!reduced && (
            <IconButton
              aria-label={paused ? t.play : t.pause}
              className={s.pause}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play /> : <Pause />}
            </IconButton>
          )}
        </div>
      </Container>
    </Section>
  );
}
