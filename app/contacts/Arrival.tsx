'use client';

import { useState } from 'react';
import { ArrowUpRight, Car, Map, MessageCircle, Truck } from 'lucide-react';
import { site } from '@/lib/siteInfo';
import styles from './arrival.module.css';

const copy = {
  label: 'Контакты',
  title: 'Склад в Казани',
  intro: 'Если поставка уже согласована, укажите номер партии.',
  action: 'Уточнить въезд',
  chat: 'Чат с менеджером',
  context: 'Адрес склада, видео проезда и время приёмки',
  load: 'Показать карту Казани',
  close: 'Скрыть карту',
  attribution: '© Участники OpenStreetMap',
  preview: 'Иллюстрация',
  driver: 'Что спросить перед рейсом',
  vehicle: 'Тип машины',
  steps: ['До выезда', 'На проходной', 'У ворот'],
};
const vehicles = [
  {
    title: 'Легковая',
    Icon: Car,
    questions: [
      'Когда можно привезти коробки и где остановиться?',
      'Нужен ли пропуск для водителя и пассажира?',
      'Куда отнести коробки и кому передать документы?',
    ],
  },
  {
    title: 'Грузовая',
    Icon: Truck,
    questions: [
      'Какой въезд подходит по высоте и массе машины? На какое время записаться?',
      'Какие данные нужны для пропуска и где ждать вызова на разгрузку?',
      'К какой рампе подъехать и кто выгрузит палеты?',
    ],
  },
];
const osm = 'https://www.openstreetmap.org/export/embed.html?bbox=48.90,55.70,49.34,55.90&layer=mapnik';

export default function Arrival() {
  const [shown, showMap] = useState(false);
  const [vehicle, select] = useState(0);
  function request() {
    window.dispatchEvent(
      new CustomEvent('alga:request', {
        detail: [copy.context, vehicles[vehicle].title].join(' · '),
      }),
    );
  }
  return (
    <>
      <section className="section">
        <div className={`wrap ${styles.grid}`}>
          <div className={styles.intro}>
            <div className="kicker">{copy.label}</div>
            <h1>{copy.title}</h1>
            <p>{site.address}<br />{site.hours}</p>
            <a href={site.phoneHref}>{site.phone}</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={site.website}>alga-fulfillment.ru</a>
            <p>{copy.intro}</p>
            <button className="btn hot" onClick={request}>
              {copy.action}
              <ArrowUpRight aria-hidden />
            </button>
            <button className="btn" aria-haspopup="dialog" onClick={() => window.dispatchEvent(new Event('alga:chat'))}>
              <MessageCircle size={20} aria-hidden />
              {copy.chat}
            </button>
          </div>
          <figure>
            <div className={styles.map}>
              {shown ? (
                <iframe
                  id="city"
                  src={osm}
                  title={copy.load}
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <span className="small">{copy.preview}</span>
              )}
              <button className="btn light" aria-expanded={shown} onClick={() => showMap(!shown)}>
                <Map aria-hidden size={20} />
                {shown ? copy.close : copy.load}
              </button>
            </div>
            {shown && (
              <figcaption className="small">
                <a href="https://www.openstreetmap.org/copyright">{copy.attribution}</a>
              </figcaption>
            )}
          </figure>
        </div>
      </section>
      <section className={`section ${styles.driver}`}>
        <div className={`wrap ${styles.grid}`}>
          <div className={styles.intro}>
            <h2>{copy.driver}</h2>
            <div role="group" aria-label={copy.vehicle} className={styles.options}>
              {vehicles.map(({ title, Icon }, i) => (
                <button key={title} aria-pressed={i === vehicle} onClick={() => select(i)}>
                  <Icon size={20} aria-hidden />
                  {title}
                </button>
              ))}
            </div>
          </div>
          <ol className={styles.steps} aria-live="polite">
            {vehicles[vehicle].questions.map((question, i) => (
              <li key={question}>
                <strong className="kicker">{copy.steps[i]}</strong>
                <p>{question}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
