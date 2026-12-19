'use client';

import { publicPath } from '@/lib/paths';
import Image from 'next/image';
import { useState } from 'react';
import styles from './S10.module.css';

const copy = {
  title: 'Что происходит после того, как вы доверили нам товар?',
  subject: 'Путь одной коробки',
  intro:
    'Она уже у ворот. Дальше её примут, сверят товар, упакуют и подготовят к отгрузке. На каком шаге хотите задержаться?',
  action: 'Изучить нужный этап',
};

const stops = [
  {
    label: 'Приёмка',
    detail:
      'Кладовщик пересчитывает товар и сверяет артикулы с вашей заявкой. Если в коробке чего-то не хватает, вы узнаете об этом до упаковки.',
    photo: publicPath('/images/carry.webp'),
    position: '50% 43%',
  },
  {
    label: 'Упаковка',
    detail:
      'Упаковщик сверяет артикул на товаре с этикеткой, подбирает защиту и закрывает коробку. Штрихкод остаётся снаружи, чтобы его можно было считать.',
    photo: publicPath('/images/packing.webp'),
    position: '80% 50%',
  },
  {
    label: 'Отгрузка',
    detail:
      'Кладовщик сверяет адрес склада и количество коробок с заявкой на поставку. После проверки партию передают водителю.',
    photo: publicPath('/images/dock.webp'),
    position: '80% 50%',
  },
];

export default function S10() {
  const [index, select] = useState(0);
  const stop = stops[index];

  return (
    <section className={`section ${styles.section}`} id="s10">
      <div className={`wrap ${styles.layout}`}>
        <h2>{copy.title}</h2>
        <div className={styles.story}>
          <div className={styles.photo}>
            {stops.map((item, i) => (
              <Image
                key={item.label}
                src={item.photo}
                alt=""
                fill
                sizes="(max-width: 760px) 100vw, 42vw"
                style={{ objectPosition: item.position, opacity: index === i ? 1 : 0 }}
              />
            ))}
            <h3>{copy.subject}</h3>
          </div>
          <div className={styles.content}>
            <p>{copy.intro}</p>
            <div className={styles.steps} role="group" aria-label={copy.action}>
              <div
                className={styles.marker}
                aria-hidden="true"
                style={{ transform: `translateX(${index * 100}%)` }}
              >
                <svg viewBox="0 0 80 74">
                  <path fill="var(--cardboard)" d="M3 16 31 4l46 9v49L48 73 3 62Z" />
                  <path fill="var(--ink)" opacity=".23" d="M48 26 77 13v49L48 73Z" />
                  <path fill="var(--paper)" opacity=".36" d="M3 16 31 4l46 9-29 13Z" />
                  <path fill="var(--orange)" d="M20 20 48 7l12 2-29 13v16l-11-3Z" />
                  <path d="M56 35 71 29v15l-15 6Z" fill="var(--paper)" />
                  <path d="M59 37v9m2-10v9m3-10v9m1-9v9m3-10v9" stroke="var(--ink)" />
                </svg>
              </div>
              {stops.map((item, i) => (
                <button
                  key={item.label}
                  type="button"
                  aria-pressed={i === index}
                  aria-controls="s10-detail"
                  onClick={() => select(i)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p id="s10-detail" aria-live="polite" aria-atomic="true" className={styles.detail}>
              {stop.detail}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
