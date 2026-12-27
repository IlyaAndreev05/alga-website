'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Phone, X, ZoomIn } from 'lucide-react';
import { Button, IconButton } from '@/components/ui/Action';
import { Heading, Section } from '@/components/ui/Primitives';
import { copy, stops } from '@/config/content/S10';
import { site } from '@/config/site';
import { paintJourney } from './S10Motion';
import { JourneyScene } from './S10Scene';
import styles from './S10.module.css';

const last = stops.length - 1;
const leadIn = 0.4;
const distance = last + leadIn * 2;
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
    const reduce = matchMedia('(prefers-reduced-motion: reduce), (max-height:36rem)');
    let current = 0;
    let enabled = false;
    let visible = false;
    let raf = 0;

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
      const ratio = -root.getBoundingClientRect().top / run;
      show(Math.max(0, Math.min(1, ratio)) * distance - leadIn);
    }
    function schedule() {
      if (!raf && visible && enabled) raf = requestAnimationFrame(update);
    }
    function measure() {
      const height = frame.offsetHeight;
      enabled = !reduce.matches && height <= window.innerHeight + 1;
      root.toggleAttribute('data-scroll', enabled);
      run = root.offsetHeight - height;
      if (enabled && run > 0) schedule();
      else {
        enabled = false;
        show(current + 0.12);
      }
    }
    jump.current = (index) => {
      if (index < 0 || index > last) return;
      const position = index + 0.12;
      show(position);
      if (enabled) {
        const y = window.scrollY + root.getBoundingClientRect().top;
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
  const { label, detail, photo } = stops[active];
  const [preview, setPreview] = useState<typeof photo>(undefined);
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
            <a href={site.max}>MAX</a>
          </div>
          <div className={styles.content}>
            <div className={styles.caption} aria-live="polite" aria-atomic="true" id="s10-detail">
              <Heading level={3}>{label}</Heading>
              <p>{detail}</p>
            </div>
            <div
              className={styles.navigation}
              role="group"
              aria-label={copy.action}
              onKeyDown={(event) => {
                const target = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: last };
                if (Object.hasOwn(target, event.key)) {
                  event.preventDefault();
                  jump.current?.(target[event.key as keyof typeof target]);
                }
              }}
            >
              <IconButton
                aria-label="Предыдущий этап"
                aria-controls="s10-detail"
                aria-disabled={active === 0}
                onClick={() => jump.current?.(active - 1)}
              >
                <ArrowLeft aria-hidden />
              </IconButton>
              <span>
                {active + 1} / {stops.length}
              </span>
              <IconButton
                aria-label="Следующий этап"
                aria-controls="s10-detail"
                aria-disabled={active === last}
                onClick={() => jump.current?.(active + 1)}
              >
                <ArrowRight aria-hidden />
              </IconButton>
            </div>
            {photo && (
              <Button
                variant="plain"
                className={styles.thumb}
                aria-haspopup="dialog"
                onClick={() => {
                  setPreview(photo);
                  dialog.current?.showModal();
                }}
              >
                <span>
                  <Image
                    unoptimized
                    loading="eager"
                    src={photo.src}
                    alt=""
                    width={photo.width}
                    height={photo.height}
                  />
                  <ZoomIn aria-hidden size="var(--icon-lg)" />
                </span>
                {copy.photo}
              </Button>
            )}
          </div>
          <div className={styles.panorama} data-stage={active}>
            <JourneyScene ref={svg} />
          </div>
        </div>
      </div>
      <dialog className={styles.photo} ref={dialog} aria-label={copy.photo}>
        <IconButton variant="light" aria-label="Закрыть фото" onClick={() => dialog.current?.close()}>
          <X size="var(--icon-md)" aria-hidden />
        </IconButton>
        {preview && (
          <Image
            src={preview.src}
            alt={preview.alt}
            width={preview.width}
            height={preview.height}
            unoptimized
            loading="eager"
          />
        )}
      </dialog>
    </Section>
  );
}
