'use client';
import { useEffect, useState } from 'react';
const labels = {
  name: 'Палитра',
  themes: ['Оранжевая', 'Картон', 'Молочная'],
  garland: 'Гирлянда',
  modes: ['По дате', 'Включена', 'Выключена'],
};
function season() {
  const [, m, d] = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' })
    .format(new Date())
    .split('-')
    .map(Number);
  return (m === 12 && d >= 15) || (m === 1 && d <= 5);
}
export function Lights() {
  const [active, set] = useState(false);
  useEffect(() => {
    const update = () => {
      const v = document.documentElement.dataset.lights;
      set(v === '1' || (v !== '2' && season()));
    };
    update();
    const timer = setInterval(update, 60000);
    window.addEventListener('alga:lights', update);
    return () => {
      clearInterval(timer);
      window.removeEventListener('alga:lights', update);
    };
  }, []);
  return active ? (
    <div className="lights" aria-hidden>
      {Array.from({ length: 24 }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  ) : null;
}
export function Preview() {
  return (
    <div className="controls small">
      {[labels.themes, labels.modes].map((list, i) => (
        <label key={i}>
          {i ? labels.garland : labels.name}{' '}
          <select
            onChange={(e) => {
              document.documentElement.dataset[i ? 'lights' : 'palette'] = e.target.value;
              window.dispatchEvent(new Event('alga:lights'));
            }}
          >
            {list.map((label, j) => (
              <option value={j} key={j}>
                {label}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}
