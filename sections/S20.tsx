'use client';

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import s from './S20.module.css';

const words = {
  title: 'У вас целый контейнер? Нам есть что обсудить',
  copy: 'Покажите обычный месяц и самый загруженный. Сверим объёмы, даты и состав работ, чтобы обсудить условия именно под ваш сезон.',
  button: 'Получить персональные условия',
  fields: ['Обычный месяц, шт.', 'Пиковый месяц, шт.', 'Артикулов', 'Отгрузок в месяц'],
  sample: 'Объём поставок',
  difference: 'Разница в пике',
  invalid: 'Пиковый объём должен быть не меньше обычного.',
  unit: 'шт.',
  question: 'Какие смены доступны в сезон и сколько будет стоить обработка партии?',
  brand: 'АЛГА',
};
const format = new Intl.NumberFormat('ru-RU');

function Container() {
  return (
    <svg className={s.cargo} viewBox="0 0 510 176" aria-hidden="true">
      <path d="M5 118 396 85 505 127 111 175Z" fill="currentColor" opacity=".18" />
      <path d="M10 38 400 4 497 31 107 69Z" fill="var(--milk)" />
      <path d="M10 38 107 69V161L10 125Z" fill="currentColor" />
      <g transform="translate(107,69) skewY(-5.55)">
        <rect width="390" height="92" fill="var(--ink)" />
        {Array.from({ length: 31 }, (_, i) => (
          <path key={i} d={`M${9 + i * 12.3} 5v81`} stroke="var(--muted)" strokeWidth="5" opacity=".52" />
        ))}
        <text x="21" y="71" fontSize="var(--title)" fontWeight="900" fill="var(--milk)">
          {words.brand}
        </text>
        <rect x="345" y="12" width="32" height="18" fill="var(--orange)" />
      </g>
      <g transform="translate(15,46) skewY(19)" stroke="var(--line)" fill="none" strokeWidth="2">
        <path d="M0 0H86V74H0ZM43 0V74M10 0V74M32 0V74M54 0V74M76 0V74M5 48H37M49 48H81" />
      </g>
    </svg>
  );
}

export default function S20() {
  const [values, setValues] = useState(['10000', '25000', '80', '8']);
  const delta = Number(values[1]) - Number(values[0]);
  const valid = values.every((v) => Number.isInteger(+v) && +v > 0 && +v <= 999999999);
  const difference = `${words.difference} +${format.format(delta)} ${words.unit}`;
  function request() {
    const detail = [
      ...words.fields.map((name, i) => `${name} — ${format.format(+values[i])}`),
      difference,
      words.question,
    ].join('. ');
    window.dispatchEvent(new CustomEvent('alga:request', { detail }));
  }
  return (
    <section id="s20" className={`section ${s.band}`}>
      <div className={`wrap ${s.grid}`}>
        <div>
          <h2>{words.title}</h2>
          <p className={s.copy}>{words.copy}</p>
          <Container />
        </div>
        <form
          className={s.sheet}
          onSubmit={(event) => {
            event.preventDefault();
            if (valid && delta >= 0) request();
          }}
        >
          <div className={s.top}>
            <span className="kicker">{words.sample}</span>
            <i aria-hidden="true" />
          </div>
          {words.fields.map((name, i) => (
            <label key={name}>
              {name}
              <input
                required
                type="number"
                inputMode="numeric"
                min={i === 1 ? Math.max(1, Number(values[0])) : 1}
                max={999999999}
                value={values[i]}
                onChange={(event) => setValues(values.map((v, j) => (i === j ? event.target.value : v)))}
              />
            </label>
          ))}
          <div className={s.bars} aria-hidden="true">
            {values.slice(0, 2).map((v, i) => (
              <span
                key={i}
                style={{ width: valid ? (100 * +v) / Math.max(+values[0], +values[1]) + '%' : 0 }}
              />
            ))}
          </div>
          <output>{valid ? (delta < 0 ? words.invalid : difference) : null}</output>
          <button className="btn">
            {words.button}
            <ArrowUpRight aria-hidden="true" size={20} />
          </button>
        </form>
      </div>
    </section>
  );
}
