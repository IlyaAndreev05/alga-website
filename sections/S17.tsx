'use client';

import { useState } from 'react';
import { Minus, Plus, Package } from 'lucide-react';
import s from './S17.module.css';

const t = {
  title: 'Одна поставка. Несколько направлений',
  copy: 'Распределите партию по складам маркетплейса. В конце сверим, все ли короба учли.',
  button: 'Выбрать направления отгрузки',
  hide: 'Свернуть настройки',
  demo: 'Распределение партии',
  note: 'Направления и даты рейсов нужно подтвердить.',
  origin: 'Казань',
  total: 'Коробов в партии',
  left: 'Осталось распределить',
  over: 'Лишних коробов',
  done: 'Все короба учтены',
  empty: 'Укажите размер партии',
  add: 'Добавить короб',
  remove: 'Убрать короб',
};
const routes = [
  { name: 'Коледино', x: 92, y: 78, d: 'M285 152 Q205 32 92 78' },
  { name: 'Екатеринбург', x: 460, y: 94, d: 'M285 152 Q374 32 460 94' },
  { name: 'Краснодар', x: 126, y: 240, d: 'M285 152 Q263 265 126 240' },
];

export default function S17() {
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState(['12', '7', '5', '0']);
  const remaining = Number(counts[0]) - counts.slice(1).reduce((a, b) => a + Number(b), 0);
  const status = !Number(counts[0])
    ? t.empty
    : remaining === 0
      ? t.done
      : `${remaining < 0 ? t.over : t.left} · ${Math.abs(remaining)}`;
  function update(i: number, value: string) {
    if (/^\d{0,5}$/.test(value)) setCounts((old) => old.map((n, k) => (i === k ? value : n)));
  }
  return (
    <section id="s17" className="section">
      <div className={`wrap ${s.grid}`}>
        <div className={s.intro}>
          <h2>{t.title}</h2>
          <p>{t.copy}</p>
          <button
            className="btn"
            aria-controls="s17-controls"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? t.hide : t.button}
          </button>
          <div hidden={!open} id="s17-controls" className={s.controls}>
            {[t.total, ...routes.map((r) => r.name)].map((name, i) => (
              <div className={s.row} key={name}>
                <label htmlFor={`box-${i}`}>{name}</label>
                <button
                  aria-label={`${t.remove} · ${name}`}
                  disabled={!Number(counts[i])}
                  onClick={() => update(i, String(Number(counts[i]) - 1))}
                >
                  <Minus size={18} />
                </button>
                <input
                  id={`box-${i}`}
                  inputMode="numeric"
                  value={counts[i]}
                  onChange={(e) => update(i, e.target.value)}
                  onBlur={() => update(i, String(Number(counts[i])))}
                />
                <button
                  aria-label={`${t.add} · ${name}`}
                  disabled={Number(counts[i]) === 99999}
                  onClick={() => update(i, String(Number(counts[i]) + 1))}
                >
                  <Plus size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
        <figure className={s.map}>
          <span className="kicker">{t.demo}</span>
          <svg viewBox="0 0 560 302" aria-hidden="true">
            {routes.map(({ name, d, x, y }, i) => {
              const n = Number(counts[i + 1]);
              return (
                <g key={name}>
                  <path d={d} pathLength="1" stroke="var(--line)" strokeWidth="4" fill="none" />
                  <path
                    className={s.route}
                    d={d}
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={n ? 0 : 1}
                    strokeWidth={4}
                    stroke="var(--orange)"
                    fill="none"
                  />
                  <circle cx={x} cy={y} r={10} fill={n ? 'var(--orange)' : 'var(--line)'} />
                  <text x={x} y={y + (i === 2 ? 38 : -25)}>
                    {name} · {n}
                  </text>
                </g>
              );
            })}
            <circle cx="285" cy="152" r="31" fill="var(--ink)" />
            <Package x={268} y={135} size={34} color="var(--paper)" />
            <text x="301" y="211">
              {t.origin}
            </text>
          </svg>
          <figcaption>
            <strong aria-live="polite">{status}</strong>
            <p className="small">{t.note}</p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
