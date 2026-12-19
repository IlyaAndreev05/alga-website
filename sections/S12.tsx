'use client';

import { useState } from 'react';
import { ArrowDownRight, PencilLine } from 'lucide-react';
import styles from './S12.module.css';

const copy = {
  title: 'Переходите в АЛГА с тарифом другого фулфилмента',
  body: 'Пришлите текущую смету и объём отгрузок за месяц. Проверим, сможем ли сохранить вашу ставку на те же услуги при тех же объёмах. Итоговую цену согласуем до вывоза товара.',
  plan: 'План переезда',
  prepare: 'Подготовить запрос',
  request: 'Хочу перейти в АЛГА. Можно ли сохранить мой тариф при тех же услугах и объёмах? Прошу согласовать цену до вывоза товара. Вот условия моей сметы.',
  action: 'Сравнить мой тариф',
  hide: 'Скрыть сравнение',
  mine: 'Моя смета',
  other: 'АЛГА',
  hint: 'Выберите условия из своей сметы слева.',
  question: 'Уточнить',
  equal: 'Единицы расчёта совпадают. Теперь можно сверить цены за одинаковый объём работ.',
  demo: 'Что проверить перед сравнением сумм',
  missing: 'Уточните, входит ли работа в стоимость и как её считают.',
};
const rows = [
  {
    name: 'Приёмка',
    options: ['За короб', 'За штуку'],
    target: 'За штуку',
    tip: 'Посчитайте, сколько штук в каждом коробе.',
  },
  {
    name: 'Маркировка',
    options: ['За штуку', 'За этикетку'],
    target: 'За штуку',
    tip: 'Проверьте, сколько этикеток нужно на один товар.',
  },
  {
    name: 'Пакет',
    options: [copy.question, 'Включён', 'За штуку'],
    target: 'Включён',
    tip: 'Добавьте стоимость пакета к цене упаковки в первой смете.',
  },
];

export default function S12() {
  const [values, setValues] = useState(() => rows.map((row) => row.options[0]));
  const [open, setOpen] = useState(false);
  const differences = rows.filter((row, i) => row.target !== values[i]);
  return (
    <section className={`section ${styles.section}`} id="s12">
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.intro}>
          <h2>{copy.title}</h2>
          <p>{copy.body}</p>
        </div>
        <div className={styles.tools}>
          <p className="small">{copy.hint}</p>
          <div className={styles.pair} data-open={open}>
            {[copy.mine, copy.other].map((heading, side) => (
              <div key={heading} className={styles.bill}>
                <h3>{heading}</h3>
                {rows.map((row, i) => (
                  <div className={styles.line} key={row.name}>
                    <span className="small">{row.name}</span>
                    {side ? (
                      <strong data-highlight={open && row.target !== values[i]}>{row.target}</strong>
                    ) : (
                      <select
                        aria-label={row.name}
                        value={values[i]}
                        onChange={(event) => {
                          const next = event.target.value;
                          setValues((old) => old.map((value, index) => (index === i ? next : value)));
                        }}
                      >
                        {Array.from(new Set([...row.options, copy.question])).map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    )}
                  </div>
                ))}
                {side ? <div className={styles.barcode} /> : <PencilLine aria-hidden size={24} />}
              </div>
            ))}
          </div>
        </div>
        <div className={styles.action}>
          <div className={styles.controls}>
            <button
              type="button"
              className="btn"
              aria-expanded={open}
              aria-controls="comparison12"
              onClick={() => setOpen(!open)}
            >
              {open ? copy.hide : copy.action}
              <ArrowDownRight aria-hidden />
            </button>
            <a href="#s27">{copy.plan}</a>
          </div>
          <div id="comparison12" aria-live="polite">
            {open && (
              <div className={styles.result}>
                <strong>{copy.demo}</strong>
                {differences.length ? (
                  rows.map(
                    (row, i) =>
                      row.target !== values[i] && (
                        <p key={row.name}>
                          <b>{row.name}. </b>
                          {values[i] === copy.question ? copy.missing : row.tip}
                        </p>
                      ),
                  )
                ) : (
                  <p>{copy.equal}</p>
                )}
                <button
                  type="button"
                  className="btn light"
                  onClick={() => {
                    const terms = rows.map((row, i) => `${row.name} — ${values[i].toLowerCase()}`);
                    const detail = [copy.request, ...terms].join('\n');
                    window.dispatchEvent(new CustomEvent('alga:request', { detail }));
                  }}
                >
                  {copy.prepare}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
