'use client';

import { useState } from 'react';
import { Layers, RotateCcw } from 'lucide-react';
import styles from './S15.module.css';

const heading = 'Разберём упаковку по слоям';
const intro =
  'Снимите защиту с кружки. Видно, где ручка может удариться о стенку коробки? Теперь попробуйте собрать упаковку заново.';
const start = 'Изучить слои упаковки';
const reset = 'Собрать заново';
const scene = 'Кружка в открытой коробке, вид сверху';
const layers = [
  ['Наполнитель', 'Смятая крафт-бумага заполняет пустоты. Без неё кружка может сдвинуться к краю коробки.'],
  [
    'Защита стенок',
    'Пузырчатая плёнка смягчает удары по бокам кружки. Края плёнки должны перекрывать друг друга.',
  ],
  ['Защита ручки', 'Мягкая вставка внутри ручки и обёртка снаружи защищают её от прямого удара о картон.'],
];
const check = 'Слегка покачайте закрытую коробку. Если кружка двигается, добавьте наполнителя.';

export default function S15() {
  const [removed, setRemoved] = useState(0);
  const [checked, setChecked] = useState(false);
  function change(count: number) {
    setRemoved(count);
    setChecked(count === 0);
  }
  return (
    <section id="s15" className={`section ${styles.section}`}>
      <div className={`wrap ${styles.grid}`}>
        <header>
          <h2>{heading}</h2>
          <p>{intro}</p>
        </header>
        <svg
          className={styles.scene}
          viewBox="0 0 640 490"
          role="img"
          aria-label={scene}
          stroke="var(--ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        >
          <defs>
            <pattern id="bubbles15" patternUnits="userSpaceOnUse" width="21" height="21">
              <rect width="21" height="21" stroke="none" fill="var(--milk)" />
              <circle cx="10" cy="10" r="8" fill="var(--paper)" strokeWidth="1.3" />
            </pattern>
            <g id="paper15" fill="var(--cardboard)">
              <path d="M142 84l58 6 24-12 52 19 43-16 31 16 31-20 47 17 51-12 22 58-26 20 24 31-21 39-48-28 2-36-44 4-49-33-52 28-37-23-33 42-46-21-26 28 11-68Z" />
              <path
                d="M148 91l28 44 24-45 18 42 58-35 11 68m32-84 20 56 42-60 12 49 35-32 4 72 47-84m-4 78-43 6m-215 18 1-52-47 31"
                fill="none"
                strokeWidth="2"
              />
            </g>
          </defs>
          <g fill="var(--cardboard)">
            <path d="M121 67L165 7H475L519 67 630 110V380L519 423 475 483H165L121 423 10 380V110Z" />
            <path d="M121 67H519V423H121Z" fill="color-mix(in srgb,var(--ink) 24%,var(--cardboard))" />
            <path d="M121 67l20 20h358l20-20m-20 20v316l20 20m-20-20H141l-20 20m20-20V87" fill="none" />
          </g>
          <g className={removed >= 1 ? styles.gone : undefined}>
            <use href="#paper15" className={styles.up} />
            <g transform="rotate(180 320 245)">
              <use href="#paper15" className={styles.up} />
            </g>
            <path
              className={styles.left}
              d="M149 177l42-18 25 49-18 22 16 29-8 71-55-5 12-48-19-41 24-18zM144 236l54-6-35 47 43 53"
              fill="var(--cardboard)"
            />
            <path
              className={styles.right}
              d="M465 189l34 19-16 35 15 38-20 57-40-26 12-65zM483 243l-40 56 35 39"
              fill="var(--cardboard)"
            />
          </g>
          <g className={styles.cup} data-bare={removed === 3}>
            <path d="M358 203H399a42 42 0 0 1 0 84H358v-20h41a22 22 0 0 0 0-44H358Z" fill="var(--orange)" />
            <circle cx="285" cy="245" r="94" fill="var(--orange)" />
            <circle cx="285" cy="245" r="82" fill="var(--paper)" />
            <path
              d="M215 260a72 72 0 0 1 95-83"
              fill="none"
              stroke="var(--line)"
              strokeWidth="10"
              strokeLinecap="round"
            />
          </g>
          <g className={removed >= 3 ? styles.gone : undefined}>
            <path
              className={styles.right}
              d="M376 184h26a61 61 0 0 1 0 122h-26Q398 245 376 184Z"
              fill="url(#bubbles15)"
            />
          </g>
          <g className={removed >= 2 ? styles.gone : undefined} fill="url(#bubbles15)">
            <path className={styles.left} d="M285 116a129 129 0 0 0 0 258v-34a95 95 0 0 1 0-190Z" />
            <path className={styles.right} d="M285 116a129 129 0 0 1 0 258v-34a95 95 0 0 0 0-190Z" />
          </g>
        </svg>
        <div>
          <div className={styles.tabs}>
            {layers.map(([label], index) => (
              <button
                key={label}
                type="button"
                className="small"
                aria-pressed={removed === index + 1}
                onClick={() => change(index + 1)}
              >
                {label}
              </button>
            ))}
          </div>
          <p className={styles.note} aria-live="polite">
            {removed ? layers[removed - 1][1] : checked ? check : null}
          </p>
          <button className="btn" type="button" onClick={() => change((removed + 1) % 4)}>
            {removed === 3 ? <RotateCcw size={19} /> : <Layers size={19} />}
            {removed === 3 ? reset : removed ? layers[removed][0] : start}
          </button>
        </div>
      </div>
    </section>
  );
}
