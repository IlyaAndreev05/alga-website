'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Camera, Phone, X } from 'lucide-react';
import { Button, IconButton } from '@/components/ui/Action';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { Heading, Section } from '@/components/ui/Primitives';
import { copy, stops } from '@/config/content/S10';
import { site } from '@/config/site';
import { paintJourney } from './S10Motion';
import { JourneyScene } from './S10Scene';
import styles from './S10.module.css';

const last = stops.length - 1;
const leadIn = 0.4;
const distance = last + leadIn * 2;
const labels = stops.map((stop) => stop.label);
const numbers = stops.map((stop, index) => (
  <span key={stop.label} aria-hidden>
    {index + 1}
  </span>
));

function useJourney() {
  const track = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState(0);
  const jump = useRef<(index: number) => void>(null);
  useEffect(() => {
    const root = track.current!;
    const frame = panel.current!;
    const paint = paintJourney(svg.current!, last);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;
    let enabled = false;
    let visible = false;
    let raf = 0;
    let top = 0;
    let run = 0;
    function show(progress: number) {
      paint(progress);
      const index = Math.max(0, Math.min(last, Math.round(progress)));
      if (index !== current) {
        current = index;
        setActive(index);
      }
    }
    function update() {
      raf = 0;
      if (!enabled || !visible || document.hidden) return;
      const ratio = (top - root.getBoundingClientRect().top) / run;
      show(Math.max(0, Math.min(1, ratio)) * distance - leadIn);
    }
    function schedule() {
      if (!raf && visible && enabled) raf = requestAnimationFrame(update);
    }
    function measure() {
      const offset = parseFloat(getComputedStyle(root).scrollMarginTop) || 0;
      const height = frame.offsetHeight;
      top = Math.max(offset, (window.innerHeight - height + offset) / 2);
      enabled = !reduce.matches && height + offset <= window.innerHeight;
      root.toggleAttribute('data-scroll', enabled);
      root.style.setProperty('--pin', String((top / window.innerHeight) * 100) + 'dvh');
      run = root.offsetHeight - height;
      if (enabled && run > 0) schedule();
      else {
        enabled = false;
        show(current + 0.12);
      }
    }
    jump.current = (index) => {
      const position = index + 0.12;
      show(position);
      if (enabled) {
        const y = window.scrollY + root.getBoundingClientRect().top - top;
        window.scrollTo({ top: y + (run * (position + leadIn)) / distance, behavior: 'instant' });
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const size = new ResizeObserver(measure);
    size.observe(frame);
    observer.observe(root);
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    reduce.addEventListener('change', measure);
    document.addEventListener('visibilitychange', schedule);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      size.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      reduce.removeEventListener('change', measure);
      document.removeEventListener('visibilitychange', schedule);
      jump.current = null;
    };
  }, []);
  return { track, panel, svg, active, jump };
}

export default function S10() {
  const { track, panel, svg, active, jump } = useJourney();
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = stops[active].photo;
  return (
    <Section className={styles.section} id="s10" aria-labelledby="s10-title">
      <div ref={track} className={styles.track}>
        <div ref={panel} className={styles.layout}>
          <div className={styles.head}>
            <Heading level={2} id="s10-title">
              {copy.title}
            </Heading>
            <a href={site.phoneHref}>
              <Phone size="var(--icon-sm)" aria-hidden />
              {copy.manager}
            </a>
          </div>
          <ChoiceGroup
            className={styles.steps}
            label={copy.action}
            options={labels}
            icons={numbers}
            value={active}
            onChange={(index) => jump.current?.(index)}
            controls="s10-detail"
          />
          <div className={styles.panorama}>
            <JourneyScene ref={svg} />
          </div>
          <div className={styles.content}>
            <div className={styles.caption} aria-live="polite" aria-atomic="true" id="s10-detail">
              {stops.map((stop, index) => (
                <div key={stop.label} aria-hidden={active !== index}>
                  <Heading level={3}>{stop.label}</Heading>
                  <p>{stop.detail}</p>
                </div>
              ))}
            </div>
            <div className={styles.tools}>
              {photo && (
                <Button
                  variant="plain"
                  aria-haspopup="dialog"
                  onClick={() => dialog.current?.showModal()}
                >
                  <Camera size="var(--icon-md)" aria-hidden />
                  {copy.photo}
                </Button>
              )}
              <a href="#s10-end" className={styles.skip}>
                Пропустить этапы
              </a>
            </div>
          </div>
        </div>
      </div>
      <dialog className={styles.photo} ref={dialog} aria-label={copy.photo}>
        <IconButton variant="light" aria-label="Закрыть фото" onClick={() => dialog.current?.close()}>
          <X size="var(--icon-md)" aria-hidden />
        </IconButton>
        {photo && (
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="90vw"
          />
        )}
      </dialog>
      <div id="s10-end" tabIndex={-1} />
    </Section>
  );
}
