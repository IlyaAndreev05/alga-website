'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { IconButton, LinkButton } from '@/components/ui/Action';
import { contactPath } from '@/config/navigation';
import { home as t } from '@/config/content/S17';
import { logos } from '@/config/content/S17Logos';
import { site } from '@/config/site';
import { Box, Person } from './S10Scene';
import s from './S17Home.module.css';

function Depot({ market }: { market?: 'ozon' | 'wb' }) {
  return (
    <g>
      <path d="M-102 0V-138L0-180L102-138V0Z" fill="var(--paper)" />
      <path
        d="M-112-135L0-182L112-135"
        strokeWidth="12"
        stroke={market ? 'var(--ink)' : 'var(--orange)'}
      />
      {market ? (
        <image href={logos[market].image} x="-90" y="-132" width="180" height="45" />
      ) : (
        <text y="-91" fontSize="57" fontWeight="800" stroke="none" fill="var(--ink)" textAnchor="middle">
          {site.brand}
        </text>
      )}
      <path d="M-65 0V-74H65V0Z" fill="var(--ink)" />
      <path d="M-60-66H60M-60-55H60" stroke="var(--art-rail)" strokeWidth="6" />
      <path d="M-119 0H119" strokeWidth="7" />
    </g>
  );
}
const incoming = 'M130 265H436';
const outgoing = ['M442 265C611 265 540 163 710 163', 'M442 265C611 265 540 433 710 433'];
function Shipment({ path, arrival = false }: { path: string; arrival?: boolean }) {
  return (
    <g>
      <animateMotion
        path={path}
        dur="7s"
        repeatCount="indefinite"
        keyPoints="0;0;1;1"
        keyTimes={arrival ? '0;0.04;0.38;1' : '0;0.49;0.90;1'}
        calcMode="linear"
      />
      <animate
        attributeName="opacity"
        values={arrival ? '0;1;1;0;0' : '0;0;1;1;0;0'}
        keyTimes={arrival ? '0;0.04;0.34;0.39;1' : '0;0.46;0.50;0.88;0.94;1'}
        dur="7s"
        repeatCount="indefinite"
      />
      <g transform="scale(.56)" strokeWidth="6">
        {arrival ? (
          <>
            <g transform="translate(-93 -37)">
              <Box />
            </g>
            <g transform="translate(2 -37)">
              <Box />
            </g>
          </>
        ) : (
          <g transform="translate(-46 -37)">
            <Box marked />
          </g>
        )}
      </g>
    </g>
  );
}
export default function S17Home() {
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
      if (motion.matches) scene.setCurrentTime(4.9);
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
        <Heading level={2} id="s17-title">
          {t.title}
        </Heading>
        <p>{t.copy}</p>
        <div className={s.scene}>
          <svg
            ref={svg}
            role="img"
            aria-label={t.description}
            viewBox="0 0 850 490"
            stroke="var(--ink)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          >
            <circle cx="430" cy="233" r="187" fill="var(--art-desk)" stroke="none" />
            <g stroke="var(--orange)" strokeDasharray="9 13" strokeWidth="7">
              {[incoming, ...outgoing].map((path) => (
                <path key={path} d={path} />
              ))}
            </g>
            <path
              stroke="var(--orange)"
              strokeWidth="8"
              d="M274 249L291 265L274 281M557 175L579 189L576 212M557 391L579 377L576 354"
            />
            <g transform="translate(92 153)">
              <Person />
              <path d="M-80 128H88" strokeWidth="7" />
              <text
                y="176"
                textAnchor="middle"
                stroke="none"
                fill="var(--ink)"
                fontSize="36"
                fontWeight="700"
              >
                Вы
              </text>
            </g>
            <g transform="translate(428 292) scale(1.12)">
              <Depot />
            </g>
            <g transform="translate(719 186) scale(.93)">
              <Depot market="ozon" />
            </g>
            <g transform="translate(719 456) scale(.93)">
              <Depot market="wb" />
            </g>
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
        <LinkButton className={s.cta} href={contactPath}>
          {t.cta}
          <ArrowRight size="var(--icon-md)" aria-hidden />
        </LinkButton>
      </Container>
    </Section>
  );
}
