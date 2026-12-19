'use client';

import { publicPath } from '@/lib/paths';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import s from './S22.module.css';

const rows = [1, 2, 3, 4, 5];
const repeats = [1, 2, 3, 4];
const frameDuration = 5500;
const labels = {
  title: 'Давайте знакомиться',
  names: 'Алмаз • Ильнур •',
  pauseRows: 'Остановить движение имён',
  resumeRows: 'Возобновить движение имён',
  founders: 'Алмаз и Ильнур, основатели АЛГА',
  intro: 'Мы — Алмаз и Ильнур, основатели АЛГА. Покажем, как готовим поставки в Казани.',
  watch: 'Смотреть слайд-шоу',
  pause: 'Пауза',
  resume: 'Продолжить',
  previous: 'Предыдущий кадр',
  next: 'Следующий кадр',
  close: 'Закрыть',
  count: ' из ',
};
const frames = [
  [
    'duo',
    'Мы открыли склад АЛГА в Казани, чтобы готовить товары продавцов к отправке на Wildberries и Ozon.',
  ],
  [
    'flow-warehouse',
    'Когда партия приезжает на склад, команда пересчитывает товар и сверяет его с вашей заявкой.',
  ],
  ['packing', 'Для каждого товара подбираем упаковку. У коробки с хрупкой посудой защищаем углы.'],
  ['bench', 'Наклеиваем этикетки и проверяем, что штрихкоды читаются.'],
  ['dock', 'Собираем коробки в одну поставку и отправляем на склад маркетплейса.'],
];

export default function S22() {
  const scene = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!scene.current) return;
    const observer = new IntersectionObserver((entries) => setVisible(entries[entries.length - 1].isIntersecting));
    observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (index === frames.length - 1) setPlaying(false);
      else setIndex(index + 1);
    }, frameDuration);
    return () => window.clearTimeout(timer);
  }, [index, playing]);

  function step(direction: number) {
    setPlaying(false);
    setIndex((current) => (current + direction + frames.length) % frames.length);
  }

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
              {repeats.map((copy) => <span key={copy}>{labels.names}</span>)}
            </div>
          ))}
        </div>
        <div className={s.photo}>
          <Image
            unoptimized
            width={1536}
            height={1024}
            src={publicPath('/images/duo.webp')}
            style={{ maskImage: `url("${publicPath('/images/duo-silhouette.svg')}")` }}
            alt={labels.founders}
          />
          <button
            ref={trigger}
            className={s.play}
            aria-label={labels.watch}
            aria-haspopup="dialog"
            onClick={() => {
              setIndex(0);
              dialog.current?.showModal();
              setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
            }}
          >
            <Play fill="currentColor" aria-hidden />
          </button>
        </div>
      </div>
      <dialog
        className={s.dialog}
        ref={dialog}
        aria-label={labels.founders}
        onClose={() => {
          setPlaying(false);
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <button className={s.close} aria-label={labels.close} onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <figure>
          <div className={s.frame}>
            <Image unoptimized fill key={index} src={publicPath(`/images/${frames[index][0]}.webp`)} alt="" />
          </div>
          <figcaption aria-live={playing ? 'off' : 'polite'}>{frames[index][1]}</figcaption>
        </figure>
        <div className={s.controls}>
          <span>
            {index + 1}
            {labels.count}
            {frames.length}
          </span>
          <button aria-label={labels.previous} onClick={() => step(-1)}>
            <ChevronLeft />
          </button>
          <button
            aria-label={playing ? labels.pause : labels.resume}
            onClick={() => {
              if (!playing && index === frames.length - 1) setIndex(0);
              setPlaying(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button aria-label={labels.next} onClick={() => step(1)}>
            <ChevronRight />
          </button>
        </div>
      </dialog>
    </section>
  );
}
