'use client';

import { useState } from 'react';
import { Link2, Wine } from 'lucide-react';
import PackingTape from './PackingTape';
import s from './S16.module.css';

const t = {
  title: 'Пришлите ссылку на товар.',
  next: 'Покажем, как его упаковать',
  copy: 'Добавьте ссылку и размеры. Укажите, что важно защитить. Подготовим задание на образец упаковки.',
  label: 'Задание на образец',
  link: 'Ссылка на карточку товара',
  hint: 'https://…',
  dimensions: ['Длина', 'Ширина', 'Высота'],
  unit: ', см',
  batch: 'Тираж, шт.',
  fragile: 'Хрупкий товар',
  note: 'Что важно защитить?',
  example: 'Ручку кружки',
  action: 'Подобрать упаковку по ссылке',
  demo: 'Добавьте ссылку на общедоступную карточку товара без личных данных.',
  count: 'Заполнено полей',
};
const measures = [...t.dimensions.map((d) => d + t.unit), t.batch];

export default function S16() {
  const [values, setValues] = useState(Array<string>(6).fill(''));
  const [fragile, setFragile] = useState(false);
  const completed = values.filter((v) => v.trim()).length;
  function bind(index: number) {
    return {
      value: values[index],
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.currentTarget.value;
        setValues((prev) => prev.map((v, i) => (i === index ? value : v)));
      },
    };
  }
  return (
    <section id="s16" className={`section ${s.band}`}>
      <div className={`wrap ${s.grid}`}>
        <div>
          <h2>
            {t.title} <span>{t.next}</span>
          </h2>
          <p className={s.copy}>{t.copy}</p>
          <PackingTape />
        </div>
        <form
          className={s.sheet}
          autoComplete="off"
          onSubmit={(event) => {
            event.preventDefault();
            const detail = [
              t.label,
              values[0],
              ...measures.map((name, i) => name + ' — ' + values[i + 1]),
              fragile && t.fragile,
              values[5].trim() && t.note + ' ' + values[5].trim(),
            ]
              .filter(Boolean)
              .join('\n');
            window.dispatchEvent(new CustomEvent('alga:request', { detail }));
          }}
        >
          <div className={s.head}>
            <h3>{t.label}</h3>
            <div
              className={s.barcode}
              aria-label={t.count}
              role="progressbar"
              aria-valuenow={completed}
              aria-valuemin={0}
              aria-valuemax={values.length}
            >
              <div style={{ transform: `scaleX(${completed / values.length})` }} />
            </div>
          </div>
          <label className={s.link}>
            {t.link}
            <Link2 aria-hidden />
            <input type="url" pattern="https?://.+" placeholder={t.hint} required {...bind(0)} />
          </label>
          <div className={s.measures}>
            {measures.map((name, i) => (
              <label key={name}>
                {name}
                <input
                  type="number"
                  min={i === 3 ? 1 : 0.01}
                  step={i === 3 ? 1 : 'any'}
                  inputMode={i === 3 ? 'numeric' : 'decimal'}
                  required
                  {...bind(i + 1)}
                />
              </label>
            ))}
          </div>
          <label>
            {t.note}
            <input placeholder={t.example} maxLength={200} {...bind(5)} />
          </label>
          <label className={s.check}>
            <input type="checkbox" checked={fragile} onChange={(e) => setFragile(e.target.checked)} />
            {t.fragile}
            <Wine aria-hidden size={20} />
          </label>
          <button type="submit" className="btn hot">
            {t.action}
          </button>
          <p className="small">{t.demo}</p>
        </form>
      </div>
    </section>
  );
}
