'use client';

import { publicPath } from '@/lib/paths';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Pause, Play, X } from 'lucide-react';
import s from './S22.module.css';

const rows = [1, 2, 3, 4, 5];
const repeats = [1, 2, 3, 4];
const labels = {
  title: 'Давайте знакомиться',
  names: ['Алмаз', 'Ильнар'],
  pauseRows: 'Остановить движение имён',
  resumeRows: 'Возобновить движение имён',
  founders: 'Алмаз и Ильнар, основатели АЛГА',
  intro: 'Мы — Алмаз и Ильнар, основатели АЛГА. Покажем, как готовим поставки в Казани.',
  watch: 'Посмотреть видео',
  video: 'Как мы готовим поставку',
  close: 'Закрыть',
};

export default function S22() {
  const scene = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!scene.current) return;
    const observer = new IntersectionObserver((entries) => setVisible(entries[entries.length - 1].isIntersecting));
    observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="s22" className={`section ${s.section}`}>
      <div className={`wrap ${s.heading}`}>
        <h2>{labels.title}</h2>
        <p>{labels.intro}</p>
        <button
          className={s.motion}
          aria-label={paused ? labels.resumeRows : labels.pauseRows}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
        </button>
      </div>
      <div ref={scene} className={s.scene} data-moving={visible && !paused}>
        <div className={s.names} aria-hidden="true">
          {rows.map((row) => (
            <div className={s.row} key={row}>
              {repeats.map((copy) => (
                <div key={copy}>
                  {labels.names.map((name) => <span key={name}>{name}</span>)}
                </div>
              ))}
            </div>
          ))}
        </div>
        <Image
          className={s.photo}
          unoptimized
          width={1536}
          height={1024}
          src={publicPath('/images/team.webp')}
          alt={labels.founders}
        />
        <button
          ref={trigger}
          className={s.play}
          aria-label={labels.watch}
          aria-haspopup="dialog"
          onClick={() => {
            dialog.current?.showModal();
            void video.current?.play().catch(() => {
              // Native controls remain available if playback is blocked.
            });
          }}
        >
          <span className={s.icon}><Play fill="currentColor" aria-hidden /></span>
          <span>{labels.watch}</span>
        </button>
      </div>
      <dialog
        className={s.dialog}
        ref={dialog}
        aria-label={labels.founders}
        onClose={() => {
          if (video.current) {
            video.current.pause();
            video.current.currentTime = 0;
          }
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <button className={s.close} aria-label={labels.close} onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <video
          ref={video}
          controls
          playsInline
          preload="none"
          aria-label={labels.video}
          src={publicPath('/images/alga.mp4')}
        />
      </dialog>
    </section>
  );
}
