'use client';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { Container, Heading, Section, Text } from '@/components/ui/Primitives';
import { Button } from '@/components/ui/Action';
import Image from 'next/image';
import { publicPath } from '@/lib/paths';
import { tour, films } from '@/config/content/S21';

import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import s from './S21.module.css';

function Parcel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round">
      <path d="M0 0h110v78H0z" fill="var(--cardboard)" />
      <path d="M0 0l32-18h110L110 0z" fill="var(--milk)" />
      <path d="M110 0l32-18v78l-32 18z" fill="color-mix(in srgb,var(--cardboard) 70%,var(--ink))" />
      <path d="M44 24V0l32-18h22L66 0v24" fill="var(--orange)" stroke="none" />
      <rect x="12" y="38" width="46" height="27" fill="var(--paper)" stroke="none" />
      <path d="M19 44v14m6-14v14m9-14v14m5-14v14m10-14v14" />
    </g>
  );
}

function Warehouse({ zone }: { zone: number }) {
  return (
    <svg viewBox="0 0 680 360" aria-hidden="true">
      <path fill="var(--line)" d="M0 278H680V360H0z" />
      <path stroke="var(--paper)" strokeWidth="5" d="M170 278L40 360M530 278L400 360" />
      {zone === 0 ? (
        <>
          <path d="M65 278V25H480V278" fill="var(--ink)" />
          <path d="M80 40H465V278H80z" fill="var(--muted)" />
          {[42, 66, 90, 114].map((y) => (
            <rect key={y} x="80" y={y} width="385" height="21" fill="var(--line)" />
          ))}
          <path d="M500 54h120v56H500z" fill="var(--orange)" />
          <path d="M586 82h-56m18-18-18 18 18 18" stroke="var(--ink)" strokeWidth="7" fill="none" />
          <g className={s.cart}>
            <Parcel x={220} y={205} />
            <Parcel x={365} y={205} />
            <Parcel x={295} y={108} />
            <path d="M200 289H530V182h42" fill="none" stroke="var(--orange)" strokeWidth="12" />
            <circle cx="238" cy="307" r="13" fill="var(--ink)" />
            <circle cx="500" cy="307" r="13" fill="var(--ink)" />
          </g>
        </>
      ) : zone === 1 ? (
        <>
          {[92, 201].map((y) => (
            <g key={y}>
              {[51, 199, 347, 495].map((x) => (
                <Parcel key={x} x={x} y={y} />
              ))}
              <path d={`M30 ${y + 87}H650`} stroke="var(--orange)" strokeWidth="16" />
            </g>
          ))}
          <path d="M32 38v276M340 38v276M648 38v276" stroke="var(--ink)" strokeWidth="14" />
        </>
      ) : (
        <>
          <path d="M63 216h553v24H63zM86 240h22v80H86zM570 240h22v80h-22z" fill="var(--ink)" />
          <g transform="translate(203 75) scale(1.8)">
            <Parcel x={0} y={0} />
          </g>
          <rect x="484" y="126" width="118" height="90" rx="14" fill="var(--muted)" />
          <path d="M505 163h76v14h-76z" fill="var(--ink)" />
          <path d="M516 170h54v66h-54z" fill="var(--paper)" />
          <path d="M524 188h38m-38 9h38m-38 16h26" stroke="var(--ink)" strokeWidth="5" />
          <circle cx="128" cy="178" r="29" fill="none" stroke="var(--orange)" strokeWidth="18" />
        </>
      )}
    </svg>
  );
}

export default function S21() {
  const [diagram, setDiagram] = useState(false);
  const [zone, setZone] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (zone < tour.zones.length - 1) setZone(zone + 1);
      else {
        setPlaying(false);
        setStarted(false);
        setZone(0);
      }
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [playing, zone]);
  return (
    <Section id="s21">
      <Container className={s.layout}>
        <Heading level={2}>{tour.title}</Heading>
        <p>{tour.intro}</p>
        <div className={s.controls}>
          <ChoiceGroup
            className={s.zones}
            label={tour.label}
            options={tour.zones.map(([name]) => name)}
            value={zone}
            onChange={setZone}
          />
          <Button
            onClick={() => {
              setPlaying(!playing);
              setStarted(true);
            }}
          >
            {playing ? <Pause size="var(--icon-sm)" /> : <Play size="var(--icon-sm)" />}
            {playing ? tour.pause : started ? tour.resume : tour.start}
          </Button>
          <Button variant="plain" onClick={() => setDiagram(!diagram)}>
            {diagram ? 'Фото склада' : 'Схема склада'}
          </Button>
        </div>
        <figure className={s.scene} data-playing={playing}>
          <Text tone="kicker">{tour.label}</Text>
          {diagram ? (
            <Warehouse zone={zone} key={zone} />
          ) : (
            <div className={s.photos}>
              {[
                ['sorting', 'partners'],
                ['shelf', 'scanner'],
                ['wrap', 'packer'],
              ][zone].map((name) => (
                <Image
                  key={name}
                  unoptimized
                  src={publicPath('/images/' + name + '.webp')}
                  width={name === 'partners' ? 640 : 767}
                  height={name === 'partners' ? 853 : 1150}
                  alt=""
                  loading="lazy"
                />
              ))}
            </div>
          )}
          <figcaption aria-live="polite">{tour.zones[zone][1]}</figcaption>
        </figure>
      </Container>
      <Container className={s.stories}>
        <Heading level={3}>Один день на складе</Heading>
        {films.map(({ file, title, text }) => (
          <article key={file}>
            <video
              controls
              playsInline
              preload="none"
              aria-label={title}
              poster={publicPath('/video/' + file + '.webp')}
              src={publicPath('/video/' + file + '.mp4')}
              onPlay={(event) => {
                const video = event.currentTarget;
                video
                  .closest('section')
                  ?.querySelectorAll('video')
                  .forEach((item) => {
                    if (item !== video) item.pause();
                  });
              }}
            />
            <Heading level={4}>{title}</Heading>
            <details>
              <summary>Читать расшифровку</summary>
              <p>{text}</p>
            </details>
          </article>
        ))}
      </Container>
    </Section>
  );
}
