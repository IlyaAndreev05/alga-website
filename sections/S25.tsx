'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUpRight, ChevronDown } from 'lucide-react';
import s from './S25.module.css';

const content = {
  code: 'А / 25',
  category: 'Договор',
  title: 'Кто ответит, если товар повредят?',
  intro: 'До первой поставки проверьте, как в договоре прописана ответственность за товар. Отметьте вопросы для менеджера.',
  route: 'Путь коробки',
  more: 'Что проверить на каждом этапе',
  button: 'Запросить договор',
  download: 'Скачать вопросы',
  note: 'Что запросить',
  document: 'Проект договора, форму акта приёмки и порядок возмещения ущерба.',
  request: 'Здравствуйте! Пришлите проект договора, форму акта приёмки и порядок возмещения ущерба.',
  followUp: 'Хочу уточнить следующие вопросы.',
  questions: [
    'Когда склад принимает на себя ответственность за товар?',
    'Как зафиксировать повреждение и в какой срок подать претензию?',
    'Как рассчитывают компенсацию и когда её выплачивают?',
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
  const [picked, setPicked] = useState<string[]>([]);
  const selected = content.questions.filter((q) => picked.includes(q));
  const checklist = [content.title, ...content.questions.map((q) => (picked.includes(q) ? '[x] ' : '[ ] ') + q),
    content.note, content.document, ...content.steps.map(([name, , tip]) => name + '\n' + tip),
  ].join('\n\n');

  function request() {
    const detail = [content.request, ...(selected.length ? [content.followUp, ...selected] : [])].join('\n');
    window.dispatchEvent(new CustomEvent('alga:request', { detail }));
  }

  return (
    <section id="s25" className={s.section} aria-labelledby="responsibility">
      <div className={s.stack}>
        <article className={s.sheet}>
          <div className={s.header}>
            <span>{content.code}</span>
            <span aria-hidden>·</span>
            <span>{content.category}</span>
            <span className={s.barcode} aria-hidden />
          </div>
          <h2 id="responsibility">{content.title}</h2>
          <p className={s.intro}>{content.intro}</p>
          <div className={s.list}>
            {content.questions.map((q) => (
              <label key={q}>
                <input type="checkbox" checked={picked.includes(q)} onChange={(e) =>
                  setPicked(e.target.checked ? [...picked, q] : picked.filter((item) => item !== q))
                } />
                {q}
              </label>
            ))}
          </div>
          <div className={s.note}>
            <h3>{content.note}</h3>
            <p>{content.document}</p>
          </div>
          <div className={s.actions}>
            <button type="button" className={`btn ${s.primary}`} onClick={request}>
              {content.button}<ArrowUpRight size={19} aria-hidden />
            </button>
            <a download="ALGA-dogovor.txt" href={`data:text/plain;charset=utf-8,${encodeURIComponent(checklist)}`}>
              {content.download}<ArrowDown size={18} aria-hidden />
            </a>
          </div>
          <details className={s.contract}>
            <summary>{content.more}<ChevronDown size={20} aria-hidden /></summary>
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
          </details>
        </article>
      </div>
    </section>
  );
}
