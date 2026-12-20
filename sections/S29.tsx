'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowDownToLine, ArrowRight, Paperclip } from 'lucide-react';
import s from './S29.module.css';

const copy = {
  title: 'Что стоит знать каждому селлеру',
  intro:
    'Выберите площадку. Пройдитесь по упаковке, этикеткам и документам, пока всё ещё можно поправить на месте.',
  read: 'Читать статью',
  save: 'Скачать памятку',
  topics: 'Темы блога',
  story: 'Как Алмаз и Ильнар открыли фулфилмент и при чём тут богатыри? Рассказываем, с чего началась АЛГА.',
};
const posts = [
  {
    topic: 'Отгрузка на Ozon',
    url: '/blog/ozon',
    title: 'Перед выездом на склад Ozon',
    steps: [
      'Сверьте склад и время в заявке на поставку.',
      'Сравните число грузовых мест с заявкой.',
      'Проверьте, читаются ли этикетки, и подготовьте документы для водителя.',
    ],
  },
  {
    topic: 'Отгрузка на Wildberries',
    url: '/blog/wb',
    title: 'Перед поставкой на Wildberries',
    steps: [
      'Сверьте дату, склад и тип поставки.',
      'Сравните содержимое каждого короба с данными в кабинете.',
      'Проверьте штрихкоды коробов и передайте водителю код поставки.',
    ],
  },
  {
    topic: 'Выбор упаковки',
    url: '/blog/packing',
    title: 'Как проверить упаковку на образце',
    steps: [
      'Осмотрите углы, крышки и хрупкие детали.',
      'Убедитесь, что товар не перемещается внутри коробки.',
      'Наклейте этикетку на ровную поверхность и проверьте её сканером.',
    ],
  },
  { topic: 'История АЛГА', url: '/blog/alga', title: 'Как два богатыря порядок на складах Казани навели', steps: [] },
];

export default function S29() {
  const [selected, select] = useState(0);
  return (
    <section id="s29" className="section" aria-labelledby="s29-title">
      <div className="wrap">
        <header className={s.line}>
          <h2 id="s29-title">{copy.title}</h2>
          <p>{copy.intro}</p>
        </header>
        <div className={s.spread}>
          <div className={s.topics} role="group" aria-label={copy.topics}>
            {posts.map(({ topic }, index) => (
              <button
                key={topic}
                aria-pressed={selected === index}
                aria-controls="s29-preview"
                onClick={() => select(index)}
              >
                {topic}
                <ArrowRight aria-hidden />
              </button>
            ))}
          </div>
          <div id="s29-preview" aria-live="polite">
            {posts.map(({ title, url, steps }, index) => (
              <article key={url} className={s.sheet} hidden={selected !== index}>
                <Paperclip className={s.clip} size={56} strokeWidth={1.6} aria-hidden />
                <h3>{title}</h3>
                {steps.length ? (
                  steps.map((step) => (
                    <label key={step}>
                      <input type="checkbox" />
                      {step}
                    </label>
                  ))
                ) : (
                  <p>{copy.story}</p>
                )}
                <div className={s.actions}>
                  <Link href={url} className="btn" aria-label={copy.read + ' «' + title + '»'}>
                    {copy.read}
                  </Link>
                  {steps.length > 0 && (
                    <a
                      className="small"
                      download={title + '.txt'}
                      href={
                        'data:text/plain;charset=utf-8,' +
                        encodeURIComponent([title, '', ...steps.map((step) => '☐ ' + step)].join('\n'))
                      }
                    >
                      <ArrowDownToLine size={18} aria-hidden />
                      {copy.save}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
