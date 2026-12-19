'use client';

import { useState } from 'react';
import { ArrowRight, ChevronDown, Coffee, Shirt, SprayCan } from 'lucide-react';
import s from './S09.module.css';

const copy = {
  title: 'Посмотрите, как мы работаем с товарами других селлеров',
  intro:
    'Откройте поставку и посмотрите, что делали с каждой вещью. Нажмите «Хочу так же», чтобы перенести эти работы в свой расчёт.',
  note: 'Учебные примеры поставок',
  open: 'Открыть кейс',
  close: 'Закрыть кейс',
  action: 'Хочу так же',
  labels: ['Задача', 'Как работали', 'Результат'],
};
const examples = [
  {
    name: 'Футболки',
    market: 'Wildberries',
    icon: Shirt,
    work: 'Сортировка по размерам, упаковка в пакеты, маркировка',
    story: [
      'Подготовить партию одинаковых футболок разных размеров.',
      'Сверили размеры на вшивных ярлыках. Сложили каждую футболку в пакет и наклеили штрихкод нужного размера.',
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
      'Проверили края на сколы. Обернули каждую кружку плёнкой, отдельно защитили ручку. Уложили в коробку и наклеили этикетку.',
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
      'Проверили блокировку распылителей, закрепили крышки. Запечатали каждый флакон в пакет и наклеили штрихкод.',
      'У каждого флакона своя герметичная упаковка, штрихкод доступен для сканирования.',
    ],
  },
];

export default function S09() {
  const [selected, select] = useState<number | null>(null);
  const current = selected === null ? null : examples[selected];

  return (
    <section id="s09" className="section">
      <div className="wrap">
        <div className={s.head}>
          <h2>{copy.title}</h2>
          <p className="lead">{copy.intro}</p>
        </div>
        <p className={s.note}>{copy.note}</p>
        <div className={s.line}>
          {examples.map(({ name, icon: Icon }, index) => {
            const expanded = selected === index;
            return (
              <button
                key={name}
                type="button"
                className={s.item}
                aria-expanded={expanded}
                aria-controls="shipment-story"
                onClick={() => select(expanded ? null : index)}
              >
                <svg viewBox="0 0 270 192" aria-hidden="true" className={s.box}>
                  <path fill="var(--cardboard)" d="M25 67 70 42H245V166L200 191H25Z" />
                  <path className={s.side} d="M200 67 245 42V166L200 191Z" />
                  <path fill="var(--ink)" d="M25 67 70 42H245L200 67Z" />
                  <g className={s.lid}>
                    <path fill="var(--cardboard)" d="M25 67 70 42H245L200 67Z" />
                    <path className={s.top} d="M25 67 70 42H245L200 67Z" />
                    <path fill="var(--orange)" d="M96 67 141 42H174L129 67Z" />
                  </g>
                  <path fill="var(--orange)" d="M96 67H129V101L122 97L116 101L109 97L102 101L96 97Z" />
                  <rect fill="var(--paper)" x="39" y="112" width="70" height="65" rx="4" />
                  <Icon x="49" y="119" width="50" height="50" strokeWidth="1.6" />
                  <path
                    stroke="var(--ink)"
                    strokeWidth="5"
                    d="M140 174H186M150 166V137M141 146L150 137L159 146M176 166V137M167 146L176 137L185 146"
                  />
                </svg>
                <strong>{name}</strong>
                <span className="small">
                  {expanded ? copy.close : copy.open}
                  <ChevronDown size={16} />
                </span>
              </button>
            );
          })}
        </div>
        <div id="shipment-story" aria-live="polite">
          {current && (
            <article className={s.story}>
              <h3>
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
              <a
                className="btn hot"
                href={`/calculator?task=${encodeURIComponent([current.market, current.name, current.work].join('. '))}`}
              >
                {copy.action}
                <ArrowRight size={20} />
              </a>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
