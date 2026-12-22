'use client';

import { useState } from 'react';
import styles from './S14.module.css';

const copy = {
  title: 'Как упакуем ваш товар?',
  select: 'Выберите, что отправляете.',
  button: 'Выбрать упаковку',
  draft: 'Черновик задания на образец',
  materials: 'Материалы',
};

const examples = [
  {
    name: 'Кружка',
    goal: 'Защитим ручку',
    method: 'Обернём ручку отдельно и заполним пустоты, чтобы кружка не ударялась о стенки коробки.',
    materials: 'Пузырчатая плёнка, бумажный наполнитель и коробка.',
  },
  {
    name: 'Футболка',
    goal: 'Сохраним форму',
    method: 'Расправим ворот и сложим футболку по вкладышу, чтобы ткань не сбилась в пакете.',
    materials: 'Картонный вкладыш и пакет с клеевым клапаном.',
  },
  {
    name: 'Шампунь',
    goal: 'Зафиксируем крышку',
    method: 'Проверим, плотно ли закрыт флакон. Закрепим крышку и запечатаем флакон в отдельный пакет.',
    materials: 'Скотч и герметичный пакет.',
  },
];

function Sample({ index }: { index: number }) {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 540 430"
      aria-hidden="true"
      fill="var(--orange)"
      stroke="var(--ink)"
      strokeWidth="4"
      strokeLinejoin="round"
    >
      <defs>
        <pattern id="bubbles14" width="32" height="32" patternUnits="userSpaceOnUse">
          <circle cx="16" cy="16" r="13" fill="var(--paper)" fillOpacity=".4" strokeWidth="1.5" />
          <path d="M8 16q0-8 8-8" fill="none" stroke="var(--paper)" />
        </pattern>
      </defs>
      <g key={index} className={styles.sample}>
        <g transform="rotate(-8 270 215)">
          {index === 0 ? (
            <>
              <path fill="var(--cardboard)" d="M99 100h350v257H99z" />
              <path d="M329 151C473 110 476 307 323 286L327 249C423 261 422 165 330 189Z" />
              <path d="M144 125H354L342 285C338 335 159 335 155 285Z" />
              <ellipse cx="249" cy="125" rx="105" ry="31" fill="var(--milk)" />
              <ellipse cx="249" cy="125" rx="88" ry="19" fill="var(--cardboard)" />
              <path d="M176 170L184 263" stroke="var(--milk)" strokeWidth="12" strokeLinecap="round" />
              <path d="M89 201L458 171V362H89Z" fill="url(#bubbles14)" />
            </>
          ) : index === 1 ? (
            <>
              <rect x="119" y="58" width="302" height="308" fill="var(--cardboard)" />
              <path d="M133 100L222 70Q270 98 318 70L407 100L468 183L390 228L370 199V340H170V199L150 228L72 183Z" />
              <path d="M222 70Q270 153 318 70M170 199V135M370 199V135M170 321H370" fill="none" />
              <path d="M302 157H348V202L325 212L302 202Z" fill="var(--milk)" />
            </>
          ) : (
            <>
              <rect x="221" y="43" width="98" height="60" rx="12" fill="var(--ink)" />
              <rect x="184" y="95" width="172" height="267" rx="45" />
              <path d="M188 163H352V293H188Z" fill="var(--milk)" />
              <path d="M270 187Q207 265 270 269Q333 265 270 187Z" />
              <path d="M206 89H334V120H206Z" fill="var(--cardboard)" />
            </>
          )}
          {index !== 0 && (
            <path
              d="M62 36H478V379H62ZM62 56H478M81 203L108 338"
              fill="var(--paper)"
              fillOpacity=".2"
              strokeWidth="2"
            />
          )}
          <g transform="translate(331 286) rotate(15)">
            <rect width="118" height="65" rx="4" fill="var(--paper)" strokeWidth="2" />
            {Array.from({ length: 19 }, (_, i) => (
              <path key={i} d={`M${14 + i * 5} 12v41`} strokeWidth={(i % 3) + 1} />
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
}

export default function S14() {
  const [index, setIndex] = useState(0);
  const item = examples[index];
  function choose() {
    const detail = `${copy.draft} · ${item.name}. ${item.method} ${copy.materials} — ${item.materials}`;
    window.dispatchEvent(new CustomEvent('alga:request', { detail }));
  }
  return (
    <section id="s14" className={`section ${styles.section}`}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.heading}>
          <h2>{copy.title}</h2>
          <p>{copy.select}</p>
          <div className={styles.switch} role="group" aria-label={copy.select}>
            {examples.map(({ name }, i) => (
              <button key={name} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
                {name}
              </button>
            ))}
          </div>
        </div>
        <Sample index={index} />
        <div className={styles.result}>
          <div aria-live="polite" aria-atomic="true">
            <h3>{item.goal}</h3>
            <p>{item.method}</p>
            <p className="small">
              <strong>{copy.materials}</strong> — {item.materials}
            </p>
          </div>
          <button type="button" className="btn" onClick={choose}>
            {copy.button}
          </button>
        </div>
      </div>
    </section>
  );
}
