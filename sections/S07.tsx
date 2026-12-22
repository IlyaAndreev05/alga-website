'use client';

import { useEffect, useState } from 'react';
import { lookup, money } from '@/lib/quote';
import styles from './S07.module.css';

const copy = {
  title: 'А что выгоднее именно вам?',
  intro: 'Сравните свой склад и АЛГА на одной партии с одинаковым набором работ.',
  button: 'Сравнить условия работы',
  modes: ['Деньги', 'Время'],
  qty: 'Размер партии, шт.',
  costs: 'Ваши расходы на партию, ₽',
  minutes: 'Минут на одну штуку у вас',
  teamMinutes: 'Минут на штуку у АЛГА по оценке команды',
  own: 'Свой склад',
  contractor: 'Ваш подрядчик',
  alga: 'АЛГА',
  work: 'Упаковка и маркировка',
  demo: 'Пакет с клапаном · M',
  missing: 'Уточнить',
  qtyQuestion: 'Сколько штук в партии?',
  costQuestion: 'Сколько стоит обработать эту партию у вас?',
  timeQuestion: 'Сколько минут занимает обработка одной штуки у вас и у АЛГА?',
  estimate: 'Уточнить время у АЛГА',
  next: 'К расчёту поставки',
  diff: 'Разница за партию',
  units: ['₽', 'ч'],
  notes: [
    'Включите долю аренды и затрат на оборудование для первой партии.',
    'Засеките, сколько времени уходит на упаковку товара и наклейку этикетки.',
    'Возьмите объём партии в самый загруженный день.',
    'Учтите долю аренды и зарплат, которая приходится на эту партию.',
    'Возьмите из счёта подрядчика только упаковку и маркировку.',
    'Учтите время сотрудников цеха на подготовку готовой продукции.',
    'Меняйте объём партии, чтобы сравнить расходы в сезон и после него.',
  ],
  rate: `Пакет с клапаном и упаковка — ${money(lookup(44).price)}, маркировка — ${money(lookup(16).price)} за штуку. Без доставки.`,
  time: 'Сравним трудозатраты в часах. Срок готовности зависит от числа сотрудников.',
};
const unitPrice = lookup(44).price + lookup(16).price;
const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const timeProfiles = [1, 2, 5];

export default function S07() {
  const [person, setPerson] = useState(0);
  const [time, setTime] = useState(false);
  const [values, setValues] = useState(['100', '', '', '']);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    function choose(event: Event) {
      const index = (event as CustomEvent<number>).detail;
      if (!copy.notes[index]) return;
      setPerson(index);
      setTime(timeProfiles.includes(index));
      setChecked(false);
    }
    window.addEventListener('alga:person', choose);
    return () => window.removeEventListener('alga:person', choose);
  }, []);

  const [qty, cost, ownMinutes, teamMinutes] = values.map((v) => (v ? Number(v.replace(',', '.')) : NaN));
  const own = time ? (qty * ownMinutes) / 60 : cost;
  const team = time ? (qty * teamMinutes) / 60 : qty * unitPrice;
  const valid = (value: number) => qty > 0 && (time ? value > 0 : value >= 0);
  const format = (value: number) => number.format(value) + ' ' + copy.units[Number(time)];
  const question = !qty ? copy.qtyQuestion : time ? copy.timeQuestion : copy.costQuestion;
  const labels = [copy.qty, copy.costs, copy.minutes, copy.teamMinutes];
  const rows = [person === 4 ? copy.contractor : copy.own, copy.alga];
  const request = 'Время упаковки и маркировки' + (qty ? ` для ${qty} шт.` : '');

  return (
    <section className={`section ${styles.section}`} id="s07" aria-labelledby="s07-title">
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.form}>
          <h2 id="s07-title">{copy.title}</h2>
          <p className="lead">{copy.intro}</p>
          <div className={styles.switch}>
            {copy.modes.map((mode, i) => (
              <button
                key={mode}
                type="button"
                aria-pressed={time === Boolean(i)}
                onClick={() => {
                  setTime(Boolean(i));
                  setChecked(false);
                }}
              >
                {mode}
              </button>
            ))}
          </div>
          <p className="small">{copy.notes[person]}</p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setChecked(true);
            }}
          >
            {(time ? [0, 2, 3] : [0, 1]).map((i) => (
              <label key={i}>
                {labels[i]}
                <input
                  inputMode={i ? 'decimal' : 'numeric'}
                  value={values[i]}
                  placeholder={copy.missing}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (!(i ? /^\d{0,8}([.,]\d{0,2})?$/ : /^\d{0,6}$/).test(value)) return;
                    setValues((prev) => prev.map((v, j) => (i === j ? value : v)));
                    setChecked(false);
                  }}
                />
              </label>
            ))}
            <button type="submit" className="btn">
              {copy.button}
            </button>
          </form>
        </div>
        <div className={styles.receipt} aria-live="polite">
          <h3>{copy.work}</h3>
          <strong className="small">{copy.demo}</strong>
          {[own, team].map((amount, i) => (
            <div className={styles.row} key={rows[i]}>
              <span>{rows[i]}</span>
              <b>{valid(amount) ? format(amount) : copy.missing}</b>
              <div aria-hidden="true">
                <i
                  style={{
                    transform: `scaleX(${valid(amount) ? amount / Math.max(own || 0, team || 0, 1e-8) : 0})`,
                  }}
                />
              </div>
            </div>
          ))}
          <p className="small">{time ? copy.time : copy.rate}</p>
          {checked && (
            <p className={styles.result}>
              {valid(own) && valid(team) ? [copy.diff, format(Math.abs(own - team))].join(' · ') : question}
            </p>
          )}
          {time && !teamMinutes ? (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('alga:request', { detail: request }))}
            >
              {copy.estimate}
            </button>
          ) : (
            <a
              href="#s08"
              onClick={() => window.dispatchEvent(new CustomEvent('alga:comparison', { detail: values[0] }))}
            >
              {copy.next}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
