'use client';

import { useState } from 'react';
import { ArrowUpRight, LockKeyhole, Truck } from 'lucide-react';
import styles from './S27.module.css';

const words = {
  title: 'Переходите в АЛГА с тарифом прежнего фулфилмента',
  offer: 'Пришлите тариф и объём отгрузок за месяц. Сравним услуги и объёмы, проверим, сможем ли сохранить вашу ставку. Цену согласуем до перевозки товара.',
  compare: 'Сравнить тарифы',
  request: 'Хочу перейти в АЛГА. Сравните, пожалуйста, мой текущий тариф с вашим при тех же услугах и объёмах. Можно ли сохранить ставку и согласовать цену до перевозки товара?',
  copy: 'Сначала отложим товар под текущие заказы. Из свободного остатка выберем, что перевезти первым и как сверить приёмку.',
  source: 'Остатки перед переездом',
  instruction: 'Отметьте товары для переезда',
  columns: ['Артикул', 'Всего', 'Резерв', 'Свободно'],
  receipt: 'Пробный вывоз',
  empty: 'Выберите свободные позиции в описи.',
  units: 'шт.',
  button: 'Составить план переезда',
  steps: [
    'Перед вывозом пересчитаем товар по описи.',
    'На приёмке сверим артикулы и количество. Если найдём расхождения, запишем их в акт.',
  ],
};
const stock = [
  { code: 'Футболка S', total: 30, held: 8 },
  { code: 'Футболка M', total: 16, held: 16 },
  { code: 'Футболка L', total: 24, held: 6 },
];

export default function S27() {
  const [picked, setPicked] = useState([stock[0].code]);
  const manifest = stock.filter((item) => item.total > item.held && picked.includes(item.code));
  return (
    <section id="s27" className="section">
      <div className="wrap">
        <div className={styles.intro}>
          <h2>{words.title}</h2>
          <div className={styles.offer}>
            <p>{words.offer}</p>
            <button
              type="button"
              className="btn hot"
              onClick={() =>
                window.dispatchEvent(new CustomEvent('alga:request', { detail: words.request }))
              }
            >
              {words.compare}
              <ArrowUpRight size={20} aria-hidden />
            </button>
          </div>
        </div>
        <div className={styles.scene}>
          <div className={styles.stock}>
            <p className="kicker">{words.source}</p>
            <h3>{words.instruction}</h3>
            <p className={styles.note}>{words.copy}</p>
            <table>
              <thead>
                <tr>
                  {words.columns.map((label) => (
                    <th key={label}>{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stock.map(({ code, total, held }) => (
                  <tr key={code}>
                    <th scope="row">
                      <label>
                        {held === total ? (
                          <LockKeyhole size={20} aria-hidden />
                        ) : (
                          <input
                            type="checkbox"
                            checked={picked.includes(code)}
                            onChange={() =>
                              setPicked((current) =>
                                current.includes(code)
                                  ? current.filter((value) => value !== code)
                                  : [...current, code],
                              )
                            }
                          />
                        )}
                        {code}
                      </label>
                    </th>
                    <td>{total}</td>
                    <td>{held}</td>
                    <td>{total - held}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={styles.ticket}>
            <h3>
              <Truck aria-hidden size={32} />
              {words.receipt}
            </h3>
            <div className={styles.items} aria-live="polite" aria-atomic="true">
              {manifest.length
                ? manifest.map(({ code, total, held }) => (
                    <p key={code}>
                      {code}
                      <strong>
                        {total - held} {words.units}
                      </strong>
                    </p>
                  ))
                : words.empty}
            </div>
            <ol className="small">
              {words.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <button
              type="button"
              className="btn"
              disabled={!manifest.length}
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent('alga:request', {
                    detail: [
                      words.button,
                      ...manifest.map((m) => m.code + ' — ' + (m.total - m.held) + ' ' + words.units),
                      ...words.steps,
                    ].join(' · '),
                  }),
                )
              }
            >
              {words.button}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
