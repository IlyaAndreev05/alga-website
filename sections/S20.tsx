'use client';

import { ArrowUpRight } from 'lucide-react';
import s from './S20.module.css';

const words = {
  title: 'У вас целый контейнер? Нам есть что обсудить',
  copy: 'Чем больше товаров мы обрабатываем для вас за месяц, тем выгоднее может быть ставка за штуку. Скидку согласуем по объёму и составу работ.',
  button: 'Обсудить скидку',
  volume: 'Товаров в месяц',
  sample: 'Если снизить ставку на',
  perItem: '₽ за штуку',
  savings: 'Экономия за месяц',
  currency: '₽',
  note: 'Условный расчёт. Точную скидку подтвердит менеджер.',
  question: 'Хочу обсудить скидку на складские работы. Сколько будет стоить обработка единицы при моём объёме?',
  brand: 'АЛГА',
};
const format = new Intl.NumberFormat('ru-RU');
const monthlyVolumes = [1000, 5000, 10000];
const savingPerItem = 2;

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
  return (
    <section id="s20" className={`section ${s.band}`}>
      <div className={`wrap ${s.grid}`}>
        <div>
          <h2>{words.title}</h2>
          <p className={s.copy}>{words.copy}</p>
          <Container />
        </div>
        <div className={s.sheet}>
          <h3>{words.sample} {savingPerItem} {words.perItem}</h3>
          <div className={s.labels}>
            <span>{words.volume}</span>
            <span>{words.savings}</span>
          </div>
          <ul className={s.bars}>
            {monthlyVolumes.map(volume => (
              <li key={volume}>
                <span>{format.format(volume)}</span>
                <strong>{format.format(volume * savingPerItem)} {words.currency}</strong>
                <i aria-hidden style={{ width: `${100 * volume / Math.max(...monthlyVolumes)}%` }} />
              </li>
            ))}
          </ul>
          <p className="small">{words.note}</p>
          <button
            type="button"
            className="btn"
            onClick={() => window.dispatchEvent(new CustomEvent('alga:request', { detail: words.question }))}
          >
            {words.button}
            <ArrowUpRight aria-hidden="true" size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
