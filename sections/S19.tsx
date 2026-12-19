'use client';

import { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import styles from './S19.module.css';

const copy = {
  title: 'Продажи растут. А склад успевает?',
  intro:
    'Сколько заказов вы собираете за смену? А сколько приходит в пик? Проверьте, что останется к вечеру.',
  capacity: 'Собираете за смену',
  peak: 'Заказов в пик',
  button: 'Смоделировать рост объёмов',
  scenario: 'Кнопка увеличит поток заказов на 50%.',
  packed: 'Соберёте',
  pending: 'Останется к вечеру',
  note: 'Пример для вашего склада. Сколько заказов сможет принять АЛГА, уточним отдельно.',
  error: 'Введите целое число от 1 до 99999.',
};
const cells = Array.from({ length: 60 }, (_, i) => i);

export default function S19() {
  const [capacity, setCapacity] = useState('200');
  const [peak, setPeak] = useState(300);
  const [rangeEnd, setRangeEnd] = useState(500);
  const limit = Number(capacity);
  const valid = limit > 0;
  const packed = Math.min(peak, limit);
  const remaining = peak - packed;
  const filled = Math.round((packed / peak) * cells.length);

  return (
    <section className="section" id="s19">
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.controls}>
          <h2>{copy.title}</h2>
          <p>{copy.intro}</p>
          <label className={styles.row}>
            {copy.capacity}
            <input
              inputMode="numeric"
              maxLength={5}
              value={capacity}
              aria-invalid={!valid}
              aria-describedby={valid ? undefined : 'capacity-error'}
              onChange={(event) => {
                if (/^\d*$/.test(event.target.value)) {
                  setCapacity(event.target.value);
                  setRangeEnd(Math.max(500, peak));
                }
              }}
            />
          </label>
          {!valid && (
            <p className="small" role="alert" id="capacity-error">
              {copy.error}
            </p>
          )}
          <div>
            <label htmlFor="shift-peak" className={styles.row}>
              {copy.peak}
              <b>{peak}</b>
            </label>
            <input
              id="shift-peak"
              type="range"
              min={1}
              max={Math.max(rangeEnd, limit * 3, peak)}
              value={peak}
              onChange={(event) => setPeak(Number(event.target.value))}
              className={styles.slider}
            />
          </div>
          <button
            type="button"
            className="btn"
            aria-describedby="shift-growth"
            onClick={() => {
              const next = Math.ceil(peak * 1.5);
              setRangeEnd(Math.max(rangeEnd, next));
              setPeak(next);
            }}
            disabled={peak >= 999999}
          >
            {copy.button}
            <TrendingUp aria-hidden size={22} />
          </button>
          <p className="small" id="shift-growth">
            {copy.scenario}
          </p>
        </div>
        <div className={styles.sheet}>
          <div className={styles.chart} aria-hidden>
            {cells.map((index) => (
              <i
                key={index}
                className={!valid ? styles.empty : index < filled ? styles.done : styles.waiting}
              />
            ))}
          </div>
          <output className={styles.totals} aria-live="polite">
            <span>
              {copy.packed}
              <b className="display">{valid ? packed : '—'}</b>
            </span>
            <span>
              {copy.pending}
              <b className="display">{valid ? remaining : '—'}</b>
            </span>
          </output>
          <p className="small">{copy.note}</p>
        </div>
      </div>
    </section>
  );
}
