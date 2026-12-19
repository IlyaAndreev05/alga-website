'use client';

import { useRef, useState } from 'react';
import { ArrowUpRight, Boxes, Shirt } from 'lucide-react';
import s from './S23.module.css';

const copy = {
  title: 'Ваш склад в вашем телефоне',
  intro:
    'Откройте один артикул. Здесь видно, сколько единиц на полке, сколько уже в резерве и сколько свободно.',
  demo: 'Посмотреть личный кабинет',
  account: 'Личный кабинет',
  url: 'https://app.mpfit.ru/',
  label: 'Остатки по артикулу',
  stock: 'Остатки',
  sku: 'Артикул',
  shelf: 'На полке',
  held: 'В резерве',
  available: 'Свободно',
  units: ' шт.',
  order: 'Показать заказ Ozon на 5 шт.',
  reset: 'Отменить заказ',
  note: 'Заказ Ozon занял 5 шт. из свободного остатка.',
};
const products = [
  { sku: 'TS-01', name: 'Футболка', total: 100, reserved: 30 },
  { sku: 'HD-02', name: 'Худи', total: 80, reserved: 45 },
  { sku: 'LS-03', name: 'Лонгслив', total: 150, reserved: 12 },
];
export default function S23() {
  const [index, select] = useState(0);
  const [ordered, order] = useState(false);
  const [open, show] = useState(false);
  const picker = useRef<HTMLSelectElement>(null);
  const { total, reserved } = products[index];
  const held = reserved + (ordered ? 5 : 0);
  const free = total - held;
  return (
    <section id="s23" className="section">
      <div className={`wrap ${s.grid}`}>
        <div className={s.intro}>
          <h2>{copy.title}</h2>
          <p>{copy.intro}</p>
          <button
            className="btn"
            aria-controls="stock-demo"
            aria-expanded={open}
            onClick={() => {
              show(true);
              picker.current?.focus({ preventScroll: true });
              picker.current?.closest('article')?.scrollIntoView({ block: 'center' });
            }}
          >
            {copy.demo}
          </button>
          <a href={copy.url}>
            {copy.account}
            <ArrowUpRight aria-hidden size={18} />
          </a>
        </div>
        <div className={s.scene}>
          <article className={s.phone} id="stock-demo" aria-label={copy.label}>
            <div className={`small ${s.line}`}>
              <Boxes aria-hidden />
              {copy.label}
            </div>
            <h3>{copy.stock}</h3>
            <label className={s.picker}>
              <Shirt aria-hidden />
              <select
                ref={picker}
                aria-label={copy.sku}
                value={index}
                onChange={(event) => {
                  select(Number(event.target.value));
                  order(false);
                  show(true);
                }}
              >
                {products.map(({ sku, name }, i) => (
                  <option key={sku} value={i}>
                    {sku} · {name}
                  </option>
                ))}
              </select>
            </label>
            <div aria-live="polite" aria-atomic="true">
              <div className={s.line}>
                {copy.shelf}
                <b>
                  {total}
                  {copy.units}
                </b>
              </div>
              <div className={s.line}>
                {copy.held}
                <b>
                  {held}
                  {copy.units}
                </b>
              </div>
              <div className={s.bar}>
                <div style={{ width: (free / total) * 100 + '%' }} />
              </div>
              <p>{copy.available}</p>
              <strong>
                {free}
                {copy.units}
              </strong>
              {ordered && <p className="small">{copy.note}</p>}
            </div>
            {open && (
              <button className="btn hot small" onClick={() => order(!ordered)}>
                {ordered ? copy.reset : copy.order}
              </button>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
