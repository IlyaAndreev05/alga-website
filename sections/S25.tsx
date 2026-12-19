'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import s from './S25.module.css';

const content = {
  title: 'А если с товаром что-то случится?',
  intro: 'Проследите путь одной коробки. Выберите этап, чтобы узнать, что проверить в договоре.',
  route: 'Путь коробки',
  button: 'Изучить договор',
  note: 'Договор пока не опубликован. Перед подписанием уточните у менеджера:',
  questions: [
    'Когда ответственность переходит от продавца к складу и от склада к перевозчику?',
    'Кому и в какой срок направить претензию? Какие документы и фотографии приложить?',
    'Как определяют размер ущерба и в каких случаях его возмещают?',
  ],
  steps: [
    [
      'Приёмка',
      'От продавца к складу',
      'С какого момента склад отвечает за товар? Уточните, кто подписывает акт приёмки и как в нём отмечают повреждения коробки.',
    ],
    [
      'Хранение',
      'На складе АЛГА',
      'Кто отвечает за сохранность товара на полке? Проверьте, как склад фиксирует недостачу и можно ли получить копию акта инвентаризации.',
    ],
    [
      'Отгрузка',
      'От склада к перевозчику',
      'Когда ответственность переходит к перевозчику? Уточните, чья подпись в накладной подтверждает передачу коробки.',
    ],
  ],
};

export default function S25() {
  const [index, select] = useState(0);
  const [, heading, question] = content.steps[index];
  return (
    <section id="s25" className="section" aria-labelledby="responsibility">
      <div className={`wrap ${s.layout}`}>
        <div>
          <h2 id="responsibility">{content.title}</h2>
          <p className={s.intro}>{content.intro}</p>
        </div>
        <div className={s.route}>
          <svg viewBox="0 0 600 154" aria-hidden="true">
            <path d="M25 143H575" stroke="var(--ink)" strokeWidth="2" strokeDasharray="9 6" />
            {[100, 300, 500].map((x) => (
              <circle key={x} cx={x} cy="143" r="7" fill="var(--ink)" />
            ))}
            <g
              className={s.box}
              style={{ transform: `translateX(${index * 200}px)` }}
              stroke="var(--ink)"
              strokeWidth="2"
              strokeLinejoin="round"
            >
              <path d="M25 38L76 9H175L124 38Z" fill="var(--milk)" />
              <path d="M124 38L175 9V97L124 126Z" fill="color-mix(in srgb,var(--cardboard) 80%,var(--ink))" />
              <path d="M25 38H124V126H25Z" fill="var(--cardboard)" />
              <path d="M62 65V38L113 9H137L86 38V65L80 60L74 65L68 60Z" fill="var(--orange)" />
              <path d="M36 82H85V114H36Z" fill="var(--paper)" />
              <path d="M43 89H76M43 96H65M43 107H78" strokeWidth="3" />
              <path
                d="M141 89V64L135 75M141 64L147 68M159 79V54L153 65M159 54L165 58"
                fill="none"
                strokeWidth="3"
              />
            </g>
          </svg>
          <div className={s.controls} role="group" aria-label={content.route}>
            {content.steps.map(([name], i) => (
              <button key={name} type="button" aria-pressed={i === index} onClick={() => select(i)}>
                {name}
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h3>{heading}</h3>
            <p>{question}</p>
          </div>
        </div>
        <details className={s.contract}>
          <summary className="btn">
            {content.button}
            <ChevronDown size={20} aria-hidden="true" />
          </summary>
          <p>{content.note}</p>
          <ul>
            {content.questions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
