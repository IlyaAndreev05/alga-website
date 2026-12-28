'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './TicketScene.module.css';

function ease(progress: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function paint(track: HTMLElement, p: number) {
  const near = ease(p, 0, 0.34);
  const launch = ease(p, 0.42, 0.82);
  const settle = ease(p, 0.82, 0.91);
  const rebound = ease(p, 0.91, 0.96);
  const leave = ease(p, 0.57, 0.82);
  const set = (property: `--${string}`, value: string | number) =>
    track.style.setProperty(property, String(value));
  set('--approach', 0.68 + near * 0.32 - leave * 0.4);
  set('--back', `${146 * ease(p, 0.27, 0.43)}deg`);
  set('--front', `${-150 * ease(p, 0.34, 0.5)}deg`);
  set('--left', `${-144 * ease(p, 0.42, 0.56)}deg`);
  set('--right', `${149 * ease(p, 0.48, 0.62)}deg`);
  set('--drop', `${-20 + 10 * near + 105 * leave}%`);
  set('--pitch', `${24 + 31 * near - 18 * leave}deg`);
  set('--yaw', `${-36 + 23 * near + 9 * leave}deg`);
  set('--parcel-alpha', 1 - leave);
  set('--ticket-alpha', ease(p, 0.42, 0.56));
  set('--lift', `${5 - 10 * launch + 6 * settle - rebound}svh`);
  set('--zoom', 0.09 + 0.93 * launch - 0.03 * settle + 0.01 * rebound);
  set('--turn', `${-22 + 25 * launch - 4 * settle + rebound}deg`);
  set('--tilt', `${59 * (1 - launch)}deg`);
  set('--reveal', `${65 * (1 - ease(p, 0.42, 0.65))}%`);
  track.toggleAttribute('data-ready', p >= 0.75);
}

export default function TicketScene({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ticket = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = track.current!;
    const panel = stage.current!;
    const card = ticket.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce), (max-height: 36rem)');
    let run = 0;
    let frame = 0;
    let visible = false;
    function update() {
      frame = 0;
      if (run > 0) paint(root, -root.getBoundingClientRect().top / run);
    }
    function schedule() {
      if (visible && run && !frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      root.toggleAttribute(
        'data-scroll',
        !reduce.matches && card.offsetHeight <= window.innerHeight * 0.78,
      );
      root.style.setProperty('--ticket-height', `${card.offsetHeight}px`);
      run = root.offsetHeight - panel.offsetHeight;
      if (!frame) update();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const resize = new ResizeObserver(measure);
    resize.observe(card);
    resize.observe(panel);
    observer.observe(root);
    reduce.addEventListener('change', measure);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      reduce.removeEventListener('change', measure);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
    };
  }, []);
  return (
    <div ref={track} className={styles.track} data-ticket-scene="">
      <div ref={stage} className={styles.stage}>
        <div className={styles.parcel} aria-hidden="true" data-parcel="">
          <div className={styles.box}>
            <div className={styles.side} />
            <div className={styles.face}>
              <b>АЛГА</b>
              <span>↑↑</span>
            </div>
            <div className={styles.well} />
            <div className={styles.left} data-flap="left" />
            <div className={styles.right} data-flap="right" />
            <div className={styles.back} data-flap="back" />
            <div className={styles.front} data-flap="front" />
          </div>
        </div>
        <div ref={ticket} className={styles.ticket} data-ticket="">
          {children}
        </div>
      </div>
    </div>
  );
}
