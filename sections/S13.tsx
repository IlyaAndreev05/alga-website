'use client';

import { useState } from 'react';
import { ArrowRight, RotateCcw, Barcode, Shirt } from 'lucide-react';
import styles from './S13.module.css';

const topic = 'Приёмка';
const title = 'Что приехало, в каком количестве и состоянии?';
const example = 'Учебная поставка';
const label = 'Футболки · 100 шт.';
const steps = [
  {
    count: '1 короб из 1',
    copy: 'Число коробов совпало с описью. А что внутри? Давайте откроем короб и сверим количество, цвет и размер футболок.',
    button: 'Посмотреть пример приёмки',
  },
  {
    count: '98 футболок из 100',
    copy: 'При пересчёте не хватило двух футболок. Теперь проверим каждую по артикулу и осмотрим ткань и швы.',
    button: 'Проверить поштучно',
  },
  {
    count: 'Недостача и пересорт',
    copy: 'Из 98 футболок одна оказалась оранжевой вместо белой. Размеры совпали, повреждений нет. Отметим в акте недостачу двух штук и пересорт по цвету.',
    button: 'Повторить пример',
  },
];

const slots = Array.from({ length: 100 }, (_, i) => i);

export default function S13() {
  const [step, setStep] = useState(0);
  const current = steps[step];
  const last = step === steps.length - 1;
  return (
    <section className="section" id="s13" aria-labelledby="s13-heading">
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.heading}>
          <p className="kicker">{topic}</p>
          <h2 id="s13-heading">{title}</h2>
        </div>
        <figure className={styles.stage}>
          <figcaption className="kicker">{example}</figcaption>
          <div className={styles.box} data-open={step > 0} aria-hidden="true">
            {slots.map((i) =>
              i >= 98 ? (
                <span key={i} className={styles.missing} />
              ) : (
                <Shirt key={i} className={last && i === 46 ? styles.mismatch : undefined} />
              ),
            )}
            <div className={styles.lid}>
              <div className={styles.sticker}>
                <strong>{label}</strong>
                <Barcode size={50} strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </figure>
        <div className={styles.controls}>
          <div aria-live="polite" aria-atomic="true">
            <h3>{current.count}</h3>
            <p>{current.copy}</p>
          </div>
          <button type="button" className="btn" onClick={() => setStep(last ? 0 : step + 1)}>
            {current.button}
            {last ? <RotateCcw size={19} aria-hidden /> : <ArrowRight size={19} aria-hidden />}
          </button>
        </div>
      </div>
    </section>
  );
}
