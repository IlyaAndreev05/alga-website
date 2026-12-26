'use client';
import { useEffect, useRef } from 'react';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { copy } from '@/config/content/S23';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { publicPath } from '@/lib/paths';
import { site } from '@/lib/siteInfo';
import s from './S23.module.css';

const clampDirection = (value: number) => Math.max(-1, Math.min(1, value));

export default function S23() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const style = scene.style;
    const measure = () => scene.getBoundingClientRect();
    let pointer: { x: number; y: number } | undefined;
    let frame = 0;

    function clearTilt() {
      style.removeProperty('--shift');
      style.removeProperty('--yaw');
      style.removeProperty('--pitch');
    }

    function updateTilt() {
      frame = 0;
      if (!pointer || reducedMotion.matches || document.hidden) return;
      const { left, right, top, bottom, width, height } = measure();
      const { x, y } = pointer;
      const verticalDistance = Math.max(top - y, y - bottom, 0);
      if (!width || !height || verticalDistance >= window.innerHeight) {
        clearTilt();
        return;
      }

      const horizontalDistance = Math.max(left - x, x - right, 0);
      const horizontalReach = Math.max(left, window.innerWidth - right, 1);
      const proximity =
        (1 - verticalDistance / window.innerHeight) *
        (1 - 0.55 * Math.min(horizontalDistance / horizontalReach, 1));
      const across = clampDirection((x - (left + width / 2)) / (width / 2));
      const down = clampDirection((y - (top + height / 2)) / (height / 2));
      style.setProperty('--shift', `${2 + across * 4 * proximity}%`);
      style.setProperty('--yaw', `${-4 + across * 15 * proximity}deg`);
      style.setProperty('--pitch', `${-down * 8 * proximity}deg`);
    }

    function queueTilt() {
      if (pointer && !frame) frame = requestAnimationFrame(updateTilt);
    }

    function resetTilt() {
      pointer = undefined;
      cancelAnimationFrame(frame);
      frame = 0;
      clearTilt();
    }

    function followCursor(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
      pointer = { x: event.clientX, y: event.clientY };
      queueTilt();
    }

    function leaveWindow(event: PointerEvent) {
      if (!event.relatedTarget) resetTilt();
    }

    window.addEventListener('pointermove', followCursor, { passive: true });
    window.addEventListener('pointerout', leaveWindow);
    window.addEventListener('pointercancel', resetTilt);
    window.addEventListener('scroll', queueTilt, { passive: true });
    window.addEventListener('resize', queueTilt);
    window.addEventListener('blur', resetTilt);
    document.addEventListener('visibilitychange', resetTilt);
    reducedMotion.addEventListener('change', resetTilt);
    return () => {
      window.removeEventListener('pointermove', followCursor);
      window.removeEventListener('pointerout', leaveWindow);
      window.removeEventListener('pointercancel', resetTilt);
      window.removeEventListener('scroll', queueTilt);
      window.removeEventListener('resize', queueTilt);
      window.removeEventListener('blur', resetTilt);
      document.removeEventListener('visibilitychange', resetTilt);
      reducedMotion.removeEventListener('change', resetTilt);
      resetTilt();
    };
  }, []);

  const screenshot = publicPath(copy.image);
  return (
    <Section id="s23" className={s.stock} aria-labelledby="stock-heading">
      <Container className={s.layout}>
        <div className={s.intro}>
          <Heading level={2} id="stock-heading">
            {copy.title}
          </Heading>
          <div className={s.info}>
            <p>
              {copy.intro} <a href={copy.homepage}>{copy.product}</a> {copy.description}
            </p>
            <div className={s.links}>
              <LinkButton href={site.account}>
                {copy.login}
                <ArrowUpRight size="var(--icon-md)" aria-hidden />
              </LinkButton>
              <a href={copy.source}>{copy.guide}</a>
            </div>
          </div>
        </div>
        <div className={s.scene} ref={sceneRef}>
          <a
            className={s.laptop}
            href={screenshot}
            target="_blank"
            rel="noopener"
            aria-label={copy.zoom}
          >
            <span className={s.lid}>
              <Image
                unoptimized
                src={screenshot}
                alt={copy.alt}
                loading="eager"
                fetchPriority="low"
                width={1164}
                height={635}
              />
            </span>
            <span className={s.base} aria-hidden="true">
              <span className={s.keyboard} />
              <span className={s.trackpad} />
              <span className={s.edge} />
            </span>
          </a>
        </div>
      </Container>
    </Section>
  );
}
