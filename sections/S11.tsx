'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import styles from './S11.module.css';

const copy = {
  title: 'Достали фулфилменты, которые косячат?',
  intro:
    'На пакете один размер, внутри другой. Или об отгрузке узнаёте, когда её уже сорвали. Что проверить на первой партии у нас?',
  label: 'Выбрать свою проблему',
  plan: 'План пробной партии',
  action: 'Обсудить план',
};
const issues = [
  ['Пересорт', 'Сверить размер на бирке с размером на пакете до отгрузки.'],
  ['Расхождение остатков', 'Пересчитать товар по артикулам и сравнить с остатками в учёте.'],
  ['Срыв срока', 'Назначить время проверки готовности партии до выезда машины.'],
  ['Спорный счёт', 'Сверить каждую строку счёта со сметой по объёму работ и цене за единицу.'],
];

export default function S11() {
  const [selected, setSelected] = useState([0]);
  const tasks = issues.filter((_, index) => selected.includes(index)).map(([, task]) => task);
  function openPlan() {
    const detail = [copy.plan, ...tasks].join('\n');
    window.dispatchEvent(new CustomEvent('alga:request', { detail }));
  }

  return (
    <section id="s11" className="section" aria-labelledby="s11-title">
      <div className={`wrap ${styles.layout}`}>
        <div>
          <h2 id="s11-title">{copy.title}</h2>
          <p className={styles.intro}>{copy.intro}</p>
          <div className={styles.options} role="group" aria-label={copy.label}>
            {issues.map(([label], index) => (
              <button
                key={label}
                type="button"
                aria-pressed={selected.includes(index)}
                onClick={() =>
                  setSelected((current) =>
                    current.includes(index) ? current.filter((id) => id !== index) : [...current, index],
                  )
                }
              >
                <Check size={18} strokeWidth={3} aria-hidden />
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.sheet}>
          <h3>{copy.plan}</h3>
          <div aria-live="polite" aria-atomic="true" className={styles.tasks}>
            {tasks.length ? (
              tasks.map((task) => (
                <p key={task}>
                  <Check aria-hidden size={24} strokeWidth={3} />
                  {task}
                </p>
              ))
            ) : (
              <p>{copy.label}</p>
            )}
          </div>
          <button type="button" className="btn" disabled={!tasks.length} onClick={openPlan}>
            {copy.action}
          </button>
        </div>
      </div>
    </section>
  );
}
