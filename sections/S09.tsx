'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Pause, Play, X, Coffee, Shirt, SprayCan } from 'lucide-react';
import { connectConveyor, Carton, Rollers } from './CaseConveyor';
import s from './S09.module.css';

const copy = {
  title: 'Кейсы и отзывы клиентов',
  reviews: 'Отзывы об АЛГА',
  sources: [
    ['Яндекс Карты', 'https://yandex.ru/maps/org/alga_fulfilment_tsentr/167659098015/reviews/'],
    ['2ГИС', 'https://2gis.ru/kazan/firm/70000001117728729/tab/reviews'],
  ],
  intro:
    'Нажмите на коробку, чтобы увидеть, как мы готовим товар к отгрузке. Кнопка «Хочу так же» перенесёт эти работы в расчёт.',
  pause: 'Остановить конвейер',
  play: 'Запустить конвейер',
  open: 'Открыть кейс',
  close: 'Закрыть кейс',
  action: 'Хочу так же',
  labels: ['Задача', 'Как работаем', 'Результат'],
};
const examples = [
  {
    name: 'Футболки',
    market: 'Wildberries',
    icon: Shirt,
    work: 'Сортировка по размерам, упаковка в пакеты, маркировка',
    story: [
      'Подготовить партию одинаковых футболок разных размеров.',
      'Сверяем размеры на вшивных ярлыках. Складываем каждую футболку в пакет и клеим штрихкод нужного размера.',
      'Размер можно проверить по этикетке, не вскрывая пакет.',
    ],
  },
  {
    name: 'Кружки',
    market: 'Ozon',
    icon: Coffee,
    work: 'Проверка на брак, упаковка в пузырчатую плёнку и коробки, маркировка',
    story: [
      'Защитить керамические кружки при перевозке.',
      'Проверяем края на сколы. Оборачиваем каждую кружку плёнкой, отдельно защищаем ручку. Укладываем в коробку и клеим этикетку.',
      'Кружка зафиксирована внутри коробки, ручка не касается стенки.',
    ],
  },
  {
    name: 'Спреи',
    market: 'Ozon',
    icon: SprayCan,
    work: 'Проверка распылителей, фиксация крышек, упаковка в пакеты, маркировка',
    story: [
      'Упаковать флаконы так, чтобы распылители случайно не сработали в пути.',
      'Проверяем блокировку распылителей, закрепляем крышки. Запечатываем каждый флакон в пакет и клеим штрихкод.',
      'У каждого флакона своя герметичная упаковка, штрихкод доступен для сканирования.',
    ],
  },
];

export default function S09() {
  const stage = useRef<HTMLDivElement>(null);
  const belt = useRef<ReturnType<typeof connectConveyor> | null>(null);
  const [selected, select] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const current = examples[(selected ?? 0) % examples.length];

  useEffect(() => {
    const controller = connectConveyor(stage.current!, examples.length, select, setPaused);
    belt.current = controller;
    return () => {
      controller.destroy();
      belt.current = null;
    };
  }, []);

  return (
    <section id="s09" className="section">
      <div className="wrap">
        <div className={s.head}>
          <h2>{copy.title}</h2>
          <div>
            <p className="lead">{copy.intro}</p>
            <div className={s.reviews}>
              <span>{copy.reviews}</span>
              {copy.sources.map(([label, url]) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                  {label} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className={s.controls}>
          {examples.map(({ name, icon: Icon }, i) => (
            <button
              key={name}
              type="button"
              aria-expanded={selected !== null && selected % examples.length === i}
              aria-controls="shipment-story"
              onClick={(e) => belt.current?.choose(i, e.currentTarget)}
            >
              <Icon size={20} aria-hidden="true" />
              {name}
            </button>
          ))}
          <button
            type="button"
            aria-label={paused ? copy.play : copy.pause}
            title={paused ? copy.play : copy.pause}
            onClick={() => belt.current?.togglePause()}
          >
            {paused ? <Play size={19} /> : <Pause size={19} />}
          </button>
        </div>
      </div>
      <div ref={stage} className={s.stage}>
        <Rollers />
        {[...examples, ...examples].map(({ name, icon }, i) => (
          <button
            type="button"
            key={i}
            className={s.box}
            data-parcel={i}
            aria-label={`${selected === i ? copy.close : copy.open} · ${name}`}
            aria-controls="shipment-story"
            aria-expanded={selected === i}
            onClick={(e) => belt.current?.choose(i, e.currentTarget, true)}
          >
            <Carton name={name} icon={icon} />
          </button>
        ))}
        <article id="shipment-story" aria-labelledby="shipment-title" className={s.story}>
          <header>
            <span className={s.code} aria-hidden="true" />
            <button type="button" aria-label={copy.close} onClick={() => belt.current?.close()}>
              <X size={22} />
            </button>
          </header>
          <h3 id="shipment-title">
            {current.name} · {current.market}
          </h3>
          <dl>
            {current.story.map((step, index) => (
              <div key={step}>
                <dt>{copy.labels[index]}</dt>
                <dd>{step}</dd>
              </div>
            ))}
          </dl>
          <Link
            className="btn hot"
            href={`/calculator/?task=${encodeURIComponent([current.market, current.name, current.work].join('. '))}`}
          >
            {copy.action}
            <ArrowRight size={20} />
          </Link>
        </article>
      </div>
    </section>
  );
}
