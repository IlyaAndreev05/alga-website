'use client';

import { useState } from 'react';
import s from './S26.module.css';

const copy = {
  title: 'Что о нас говорят селлеры',
  empty:
    'Пока нет отзывов с разрешением на публикацию. Выберите услугу, чтобы уточнить у команды, как проходит такая поставка.',
  group: 'Услуга',
  question: 'Вопрос команде АЛГА',
  ask: 'Задать вопрос',
  open: 'Посмотреть отзыв',
  source: 'Открыть источник',
  story: 'Как прошла эта поставка',
  next: 'Следующий отзыв',
  intro:
    'Выберите услугу и откройте отзыв, чтобы посмотреть источник. Подробности поставки показываем с разрешения продавца.',
};

const topics = [
  ['FBO', 'Как узнать, что склад маркетплейса принял всю партию?'],
  ['FBS', 'Как проверить, что заказ передали в доставку вовремя?'],
  ['Упаковка', 'Можно ли увидеть, как упакуют один образец, до начала работы со всей партией?'],
] as const;

type Review = {
  service: (typeof topics)[number][0];
  date: string;
  source: string;
  quote: string;
  publicationApproved: boolean;
  shipment?: { verified: boolean; approved: boolean; href: string };
};

const reviews: Review[] = [];

export default function S26() {
  const [active, select] = useState(0);
  const [index, setIndex] = useState(0);
  const [service, question] = topics[active];
  const matches = reviews.filter((item) => item.publicationApproved && item.service === service);
  const review = matches[index];
  const shipment = review?.shipment;
  return (
    <section className={`section ${s.section}`} id="s26" aria-labelledby="seller-voices">
      <div className={`wrap ${s.layout}`}>
        <div className={s.intro}>
          <h2 id="seller-voices">{copy.title}</h2>
          <p>{review ? copy.intro : copy.empty}</p>
          <div className={s.tabs} role="group" aria-label={copy.group}>
            {topics.map(([name], i) => (
              <button
                type="button"
                key={name}
                aria-pressed={i === active}
                onClick={() => {
                  select(i);
                  setIndex(0);
                }}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className={s.bubble} aria-live="polite">
          {review ? (
            <>
              <p className="kicker">
                {service} · <time dateTime={review.date}>{review.date}</time>
              </p>
              <details key={review.source + index}>
                <summary>{copy.open}</summary>
                <blockquote className="lead">{review.quote}</blockquote>
                <a href={review.source}>{copy.source}</a>
                {shipment?.verified && shipment.approved && <a href={shipment.href}>{copy.story}</a>}
              </details>
              {matches.length > 1 && (
                <button className="btn" onClick={() => setIndex((index + 1) % matches.length)}>
                  {copy.next}
                </button>
              )}
            </>
          ) : (
            <>
              <p className="kicker">{copy.question}</p>
              <p key={service} className={`lead ${s.question}`}>
                {question}
              </p>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent('alga:request', { detail: `${service} · ${question}` }),
                  )
                }
              >
                {copy.ask}
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
