'use client';
import { useRef, useState } from 'react';
import { lookup, money, integer, valueOf } from '@/lib/quote';
import { publicPath } from '@/lib/paths';
import { track } from '@/config/analytics';
import { comparisonText as copy, calculatorText as t } from '@/config/pricesCopy';
import styles from './S07.module.css';

export default function S07({ linked = false }: { linked?: boolean }) {
  const [time, setTime] = useState(false);
  const [values, setValues] = useState(['100', '', '', '0', '0', '', '']);
  const [touched, setTouched] = useState<number[]>([]);
  const cycle = useRef(new Set<string>());
  const labels = [copy.qty, ...copy.costs, ...copy.times];
  const fields = time ? [0, 5, 6] : [0, 1, 2, 3, 4];
  const [qty, rent, pay, materials, other, ownMinutes, teamMinutes] = values.map(valueOf);
  const own = time ? (qty * ownMinutes) / 60 : Math.round((rent + pay + materials + other) * 100) / 100;
  const rate = (id: number) => lookup(id).price * (lookup(id).factor ?? 1);
  const team = time
    ? (qty * teamMinutes) / 60
    : [44, 16].reduce((n, id) => n + Math.round(qty * rate(id) * 100), 0) / 100;
  const valid = (v: string, i: number) =>
    i === 0 ? integer(v) : /^\d{1,9}([.,]\d{1,2})?$/.test(v) && (!time || valueOf(v) > 0);
  const errors = fields.filter((i) => !valid(values[i], i));
  const result = !errors.length;
  const format = (n: number) =>
    time ? n.toLocaleString('ru-RU', { maximumFractionDigits: 4 }) + ' ' + copy.hour : money(n);
  function update(i: number, v: string) {
    const data = values.map((s, j) => (i === j ? v : s));
    setValues(data);
    if (!touched.includes(i)) setTouched([...touched, i]);
    const seen = cycle.current;
    const params = { scheme: 'warehouse' };
    if (!seen.size) {
      track('calc_start', params);
      seen.add('start');
    }
    if (!seen.has('result') && fields.every((j) => valid(data[j], j))) {
      track('calc_step', { ...params, step_id: '1' });
      track('calc_result', params);
      seen.add('result');
    }
  }
  return (
    <section className={'section ' + styles.section} id="s07" aria-labelledby="s07-title">
      <div className={'wrap ' + styles.layout}>
        <div className={styles.form}>
          <h2 id="s07-title">{copy.title}</h2>
          <p>{copy.intro}</p>
          <div className={styles.switch}>
            {copy.modes.map((mode, i) => (
              <button
                key={mode}
                type="button"
                aria-pressed={time === Boolean(i)}
                onClick={() => {
                  cycle.current.clear();
                  setTime(Boolean(i));
                }}
              >
                {mode}
              </button>
            ))}
          </div>
          {fields.map((i) => (
            <label key={i}>
              <span>
                {labels[i]} <em>*</em>
              </span>
              <input
                required
                id={'s07-field-' + i}
                className="ym-disable-keys"
                aria-invalid={touched.includes(i) && errors.includes(i)}
                inputMode={i ? 'decimal' : 'numeric'}
                value={values[i]}
                placeholder={copy.missing}
                maxLength={i ? 12 : 6}
                onChange={(e) => update(i, e.target.value)}
              />
            </label>
          ))}
          <small>{t.required}</small>
          {errors.some((i) => touched.includes(i)) && (
            <div role="alert" className={styles.errors}>
              <strong>
                {t.errors} ({errors.filter((i) => touched.includes(i)).length})
              </strong>
              {errors
                .filter((i) => touched.includes(i))
                .map((i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={(e) =>
                      (e.currentTarget.getRootNode() as Document | ShadowRoot)
                        .getElementById('s07-field-' + i)
                        ?.focus()
                    }
                  >
                    {labels[i]} · {!i ? copy.qtyQuestion : time ? copy.timeQuestion : copy.valueQuestion}
                  </button>
                ))}
            </div>
          )}
        </div>
        <div className={styles.receipt + ' ym-hide-content'} aria-live="polite">
          <h3>{copy.work}</h3>
          <strong className="small">{copy.demo}</strong>
          {[own, team].map((amount, i) => {
            const ready = result || (i === 1 && !time && integer(values[0]));
            return (
              <div className={styles.row} key={copy.rows[i]}>
                <span>{copy.rows[i]}</span>
                <b>{ready ? format(amount) : copy.missing}</b>
                <div aria-hidden="true">
                  <i
                    style={{ transform: 'scaleX(' + (result ? amount / Math.max(own, team, 1e-8) : 0) + ')' }}
                  />
                </div>
              </div>
            );
          })}
          <p className="small">
            {time
              ? copy.time
              : copy.parts[0] +
                ' — ' +
                money(rate(44)) +
                ', ' +
                copy.parts[1] +
                ' — ' +
                money(rate(16)) +
                ' ' +
                copy.per +
                '. ' +
                copy.scope}
          </p>
          {result && (
            <p className={styles.result}>
              {own === team
                ? copy.same
                : copy.diff + ' · ' + format(Math.abs(own - team)) + ' → ' + copy.rows[Number(own > team)]}
            </p>
          )}
          <a
            href={linked ? publicPath('/calculator/' + (integer(values[0]) ? '#s08' : '')) : '#s08'}
            onClick={(e) => {
              if (!integer(values[0])) return;
              if (linked) {
                try {
                  sessionStorage.setItem('alga:qty', values[0]);
                } catch {}
              } else {
                const calc = (e.currentTarget.getRootNode() as Document | ShadowRoot).getElementById('s08');
                if (calc) {
                  e.preventDefault();
                  window.dispatchEvent(new CustomEvent('alga:comparison', { detail: values[0] }));
                  calc.scrollIntoView();
                }
              }
            }}
          >
            {copy.next}
          </a>
        </div>
      </div>
    </section>
  );
}
