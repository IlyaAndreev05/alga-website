'use client';

import { useState, useEffect, useRef } from 'react';
import { Download, ReceiptText, Search, X } from 'lucide-react';
import {
  litersOf,
  quoteErrors,
  decimal,
  groups,
  money,
  quote,
  rates,
  sizes,
  storageRate,
  tiers,
  valueOf,
  type Edit,
  type Input,
} from '@/lib/quote';
import { publicPath } from '@/lib/paths';
import s from './S08.module.css';

import { LeadForm, leadsEnabled } from '@/components/LeadForm';
import { track } from '@/config/analytics';
import { calculatorText as t } from '@/config/pricesCopy';
const types = ['FBO', 'FBS'] as const;
function Amount({ amount }: { amount: number }) {
  const node = useRef<HTMLSpanElement>(null);
  const last = useRef(amount);
  useEffect(() => {
    const span = node.current;
    if (!span) return;
    const prev = last.current;
    if (prev === amount || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      last.current = amount;
      span.textContent = money(amount);
      return;
    }
    const start = performance.now();
    let raf = 0;
    function frame(time: number) {
      const p = Math.min(1, Math.max(0, (time - start) / 210));
      last.current = p === 1 ? amount : prev + (amount - prev) * (1 - (1 - p) ** 3);
      if (span) span.textContent = money(last.current);
      if (p < 1) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [amount]);
  return <span ref={node}>{money(amount)}</span>;
}
export default function S08() {
  return <Calculator />;
}

type Preset = 'storage' | 'packing';
const start = (mode: Input['mode'], service?: Preset, qty = '100'): Input => ({
  mode,
  qty,
  incoming: '1',
  days: '0',
  stock: '100',
  volume: '1',
  dimensions: ['20', '10', '5'],
  selection: service === 'storage' ? { 5: {} } : service === 'packing' ? { 44: {} } : { 44: {}, 16: {} },
});
export function Calculator({
  standalone = false,
  initialScheme = 'FBO',
  service,
  offline = false,
}: {
  standalone?: boolean;
  initialScheme?: Input['mode'];
  service?: Preset;
  offline?: boolean;
}) {
  const Heading = standalone ? 'h1' : 'h2';
  const [form, setForm] = useState<Input>(() => start(initialScheme, service));
  const [compared, setCompared] = useState(false);
  const [request, setRequest] = useState(false);
  const [find, setFind] = useState('');
  const [group, setGroup] = useState(service ? t.selected : groups[0]);
  const { mode, qty, volume, days, selection, dimensions, stock, incoming } = form;
  const scheme = mode === 'FBS' ? 'fbs' : 'fbo';
  const chosen = Object.keys(selection).map(Number);
  const result = quote(form);
  const error = result.error;
  const liters = dimensions ? litersOf(dimensions) : decimal(volume) ? valueOf(volume) : 0;
  const tier = tiers.find((t) => liters > 0 && liters <= t.max);
  const receipt = useRef<HTMLElement>(null);
  const sides = useRef(['20', '10', '5']);
  const cycle = useRef(new Set<string>());
  function reset() {
    cycle.current.clear();
    sides.current = ['20', '10', '5'];
    setForm(start(mode, service));
    setFind('');
    setGroup(service ? t.selected : groups[0]);
    setCompared(false);
    setRequest(false);
  }
  function patch(obj: Partial<Input>, step = 2) {
    const next = { ...form, ...obj };
    if (obj.mode && obj.mode === mode) return;
    const target = next.mode === 'FBS' ? 'fbs' : 'fbo';
    if (obj.mode) {
      cycle.current.clear();
      setRequest(false);
      track('service_select', { scheme: target });
    }
    const seen = cycle.current;
    if (!seen.size) {
      track('calc_start', { scheme: target });
      seen.add('start');
    }
    if (!quote(next).error) {
      if (!seen.has(String(step))) {
        track('calc_step', { scheme: target, step_id: String(step) });
        seen.add(String(step));
      }
      if (!seen.has('result')) {
        track('calc_result', { scheme: target });
        seen.add('result');
      }
    }
    setCompared(false);
    setForm(next);
  }
  useEffect(() => {
    function compare(event: Event) {
      const qty = (event as CustomEvent<string>).detail;
      setForm(start('FBO', undefined, qty));
      setCompared(true);
      setFind('');
      setGroup(t.selected);
      setRequest(false);
      cycle.current.clear();
    }
    if (standalone && !offline && window.location.hash === '#s08') {
      try {
        const prior = sessionStorage.getItem('alga:qty');
        sessionStorage.removeItem('alga:qty');
        if (prior && /^\d{1,6}$/.test(prior)) compare(new CustomEvent('alga:comparison', { detail: prior }));
      } catch {}
    }
    window.addEventListener('alga:comparison', compare);
    return () => window.removeEventListener('alga:comparison', compare);
  }, []);
  function change(id: number, edit?: Edit) {
    const sel = { ...selection };
    if (edit) sel[id] = { ...sel[id], ...edit };
    else delete sel[id];
    patch({ selection: sel }, 3);
  }
  const errors = quoteErrors(form);
  const bad = (id: string) => errors.some((e) => e.id === id);
  function jump(id: string) {
    if (id.startsWith('rate-')) {
      setFind('');
      setGroup(t.selected);
    }
    const root = receipt.current?.getRootNode() as Document | ShadowRoot;
    requestAnimationFrame(() => root.getElementById('s08-' + id)?.focus());
  }
  function field(id: string, label: string, val: string, onValue: (v: string) => void, isDecimal = false) {
    return (
      <label key={id}>
        <span>
          {label} <em>*</em>
        </span>
        <input
          required
          id={'s08-' + id}
          aria-invalid={bad(id)}
          className="ym-disable-keys"
          inputMode={isDecimal ? 'decimal' : 'numeric'}
          maxLength={isDecimal ? 11 : 6}
          value={val}
          onChange={(e) => onValue(e.target.value)}
        />
      </label>
    );
  }
  const notes = mode === 'FBS' ? [t.fbsNote, t.stockNote] : selection[5] ? [t.period] : [];
  const taskText = [
    t.id + ' · ' + mode + ' · ' + qty + ' шт.',
    mode === 'FBS'
      ? t.package +
        ' · ' +
        (dimensions ? dimensions.join(' × ') + ' см · ' : '') +
        String(liters).replace('.', ',') +
        ' л'
      : t.incoming + ' · ' + incoming,
    ...result.lines.map((l) => l.label + ' · ' + l.detail + ' = ' + money(l.amount)),
    t.total + ' ' + money(result.total),
    t.unit + ' ' + money(result.perItem),
    ...notes,
    t.estimate,
  ].join('\n');
  const work = result.lines.map((line) => line.label).join(', ');
  useEffect(() => {
    if (standalone) return;
    const detail = result.error ? { qty: '', work: '', estimate: '' } : { qty, work, estimate: taskText };
    window.dispatchEvent(new CustomEvent('alga:batch', { detail }));
  }, [standalone, qty, work, taskText, result.error]);

  function download() {
    track('estimate_download', { scheme });
    const url = URL.createObjectURL(new Blob(['\ufeff' + taskText], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ALGA-' + mode + '-' + qty + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const query = find.trim().toLocaleLowerCase('ru');
  const list = rates.filter(
    (r) =>
      (r.id < 39 || r.id > 41) &&
      (query
        ? (r.name + ' ' + r.unit + ' ' + r.group).toLowerCase().includes(query)
        : group === t.selected
          ? Boolean(selection[r.id])
          : r.group === group),
  );
  return (
    <section id="s08" className={`section ${s.section}`} aria-labelledby="s08-title">
      <div className="wrap">
        <Heading id="s08-title" className={s.title}>
          {t.title}
        </Heading>
        <p className={`lead ${s.intro}`}>{t.intro}</p>
        {!offline && (
          <div className={s.links}>
            <a href={publicPath('/prices/')}>{t.priceList}</a>
            <a href={publicPath('/prices/alga.csv')} download="ALGA.csv">
              <Download aria-hidden size={16} /> {t.source}
            </a>
            <a href="#s07">{t.compare}</a>
          </div>
        )}
        <div className={s.grid}>
          <div className={s.entry}>
            <h3>{t.mode}</h3>
            <div className={s.schemes} role="group" aria-label={t.mode}>
              {types.map((k) => (
                <button key={k} aria-pressed={mode === k} onClick={() => patch({ mode: k }, 1)}>
                  <b>{k}</b>
                  <span>{k === 'FBO' ? t.fbo : t.fbs}</span>
                </button>
              ))}
            </div>
            {compared && <p role="status">{t.comparison}</p>}
            <h3>{t.batch}</h3>
            <div className={s.columns}>
              {field('qty', mode === 'FBS' ? t.weekly : t.qty, qty, (qty) => patch({ qty }))}
              {mode === 'FBO' &&
                field('incoming', t.incoming, incoming ?? '', (incoming) => patch({ incoming }), true)}
            </div>
            {mode === 'FBS' ? (
              <>
                <div role="group" aria-label={t.method} className={s.modes}>
                  {[true, false].map((active) => (
                    <button
                      key={String(active)}
                      aria-pressed={active === !!dimensions}
                      onClick={() => {
                        if (active === !!dimensions) return;
                        if (dimensions) sides.current = dimensions;
                        patch({
                          dimensions: active ? sides.current : undefined,
                          volume: !active && liters ? String(Math.ceil(liters * 10000) / 10000) : volume,
                        });
                      }}
                    >
                      {active ? t.dimensionsMode : t.volumeMode}
                    </button>
                  ))}
                </div>
                <div className={s.columns}>
                  {dimensions
                    ? dimensions.map((v, i) =>
                        field(
                          'side' + i,
                          t.sides[i],
                          v,
                          (next) =>
                            patch({ dimensions: dimensions.map((side, j) => (i === j ? next : side)) }),
                          true,
                        ),
                      )
                    : field('volume', t.volume, volume, (volume) => patch({ volume }), true)}
                  {dimensions && (
                    <label>
                      {t.volume}
                      <input
                        readOnly
                        className="ym-disable-keys"
                        value={liters ? String(liters).replace('.', ',') : ''}
                      />
                    </label>
                  )}
                </div>
                <p>{t.tiers}</p>
                <div className={s.bands}>
                  {tiers.map((b) => (
                    <div key={b.id} aria-current={tier?.id === b.id ? 'true' : undefined}>
                      <b>{b.id}</b>
                      <small>≤ {b.max.toLocaleString('ru-RU')} л</small>
                      <strong>{money(b.price)}</strong>
                    </div>
                  ))}
                </div>
                <p>{t.included}</p>
                <h3>{t.store}</h3>
                <div className={s.columns}>
                  {field('days', t.days, days, (days) => patch({ days }, 3))}
                  {Number(days) > 0 && field('stock', t.stock, stock ?? '', (stock) => patch({ stock }, 3))}
                </div>
                <p>
                  {money(storageRate)} {t.liter}. {t.stockNote}
                </p>
              </>
            ) : (
              <>
                <p>{t.helper}</p>
                <div className={s.tools}>
                  <h3>{t.jobs}</h3>
                  <button
                    onClick={() => {
                      patch({ selection: {} }, 3);
                      setFind('');
                      setGroup(groups[0]);
                    }}
                  >
                    {t.clear}
                  </button>
                </div>
                <div className={s.filters}>
                  <select
                    id="s08-selection"
                    aria-label={t.jobs}
                    value={group}
                    onChange={(e) => {
                      setGroup(e.target.value);
                      setFind('');
                    }}
                  >
                    {[...groups, t.selected].map((g) => (
                      <option key={g} value={g}>
                        {g}
                        {g === t.selected ? ' · ' + chosen.length : ''}
                      </option>
                    ))}
                  </select>
                  <label>
                    <Search size={16} aria-hidden />
                    <input
                      type="search"
                      className="ym-disable-keys"
                      aria-label={t.find}
                      placeholder={t.find}
                      value={find}
                      onChange={(e) => setFind(e.target.value)}
                    />
                  </label>
                </div>
                {!list.length && <p className="small">{query ? t.notFound : t.choose}</p>}
                <div className={s.list}>
                  {list.map((r) => {
                    const edit = selection[r.id];
                    const k = edit?.factor ?? r.factor ?? 1;
                    return (
                      <div key={r.id} className={s.option} data-active={!!edit}>
                        <label>
                          <input
                            type="checkbox"
                            checked={!!edit}
                            onChange={(e) => change(r.id, e.target.checked ? {} : undefined)}
                          />
                          <span>{r.name}</span>
                          <b title={t.fee}>
                            {money(r.price * k)} / {r.unit}
                          </b>
                        </label>
                        {edit && (
                          <div className={s.adjust}>
                            {r.factor && (
                              <label>
                                {t.dimensions}
                                <select
                                  aria-label={t.dimensions + ' · ' + r.name}
                                  value={k}
                                  onChange={(e) => change(r.id, { factor: Number(e.target.value) })}
                                >
                                  {sizes.map((o) => (
                                    <option key={o.value} value={o.value}>
                                      {o.label} × {o.value.toLocaleString('ru-RU')}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            )}
                            <label>
                              <span>
                                {r.unit}
                                <em>*</em>
                              </span>
                              <input
                                aria-label={t.count + ' · ' + r.name + ' · ' + r.unit}
                                inputMode={r.unit === 'м³' ? 'decimal' : 'numeric'}
                                maxLength={11}
                                id={'s08-rate-' + r.id}
                                className="ym-disable-keys"
                                aria-invalid={bad('rate-' + r.id)}
                                value={
                                  edit.count ??
                                  (r.unit === 'шт.' ? qty : r.unit === 'м³' ? form.incoming : '1')
                                }
                                placeholder={t.count}
                                onChange={(e) => change(r.id, { count: e.target.value })}
                              />
                            </label>
                          </div>
                        )}
                        {r.id === 5 && edit && <p className="small">{t.period}</p>}
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className={s.selected}
                  onClick={() => {
                    setFind('');
                    setGroup(t.selected);
                  }}
                >
                  {t.selected} · {chosen.length}
                </button>
              </>
            )}
            <p>{t.required}</p>
            {errors.length > 0 && (
              <div role="alert" className={s.errors}>
                <strong>
                  {t.errors} ({errors.length})
                </strong>
                {errors.map(({ id, msg }) => (
                  <button type="button" key={id} onClick={() => jump(id)}>
                    {msg}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            className={s.compact + ' ym-hide-content'}
            onClick={() => receipt.current?.scrollIntoView({ block: 'start' })}
          >
            {t.back} <b>{error ? t.no : money(result.total)}</b> ↓
          </button>
          <aside ref={receipt} className={s.receipt + ' ym-hide-content'} aria-label={t.sum}>
            <div className={s.row}>
              <h3>
                {t.sum}
                {' · ' + mode}
              </h3>
              <ReceiptText size={30} aria-hidden />
            </div>
            {error ? (
              <p>{t.no}</p>
            ) : (
              <>
                <div className={s.lines}>
                  {result.lines.map((l, i) => (
                    <div className={s.line} key={l.label + l.detail}>
                      <span>
                        {l.label}
                        <small>{l.detail}</small>
                      </span>
                      <b>{money(l.amount)}</b>
                      {mode === 'FBO' && i < chosen.length && (
                        <button aria-label={t.remove + ' ' + l.label} onClick={() => change(chosen[i])}>
                          <X size={15} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className={s.row}>
                  <span>{t.unit}</span>
                  <b>{money(result.perItem)}</b>
                </div>
                <div aria-live="polite" className={s.total}>
                  {t.total}
                  <strong>
                    <Amount amount={result.total} />
                  </strong>
                </div>
                {notes.map((note) => (
                  <p className="small" key={note}>
                    {note}
                  </p>
                ))}{' '}
                <button type="button" className={s.save} onClick={download}>
                  <Download aria-hidden size={18} />
                  {t.save}
                </button>
                <small>{t.estimate}</small>
                {leadsEnabled && !offline && (
                  <button
                    className="btn"
                    onClick={() => {
                      setRequest(true);
                      requestAnimationFrame(() =>
                        document.getElementById('estimate-request')?.scrollIntoView(),
                      );
                    }}
                  >
                    {t.request}
                  </button>
                )}
              </>
            )}
            <div aria-hidden className={s.code} />
            <button type="button" className={s.save} onClick={reset}>
              {t.reset}
            </button>
          </aside>
        </div>
        {leadsEnabled && !offline && request && !error && (
          <div id="estimate-request" className={s.request}>
            <LeadForm formId="calculator" service={mode} estimate={taskText} />
          </div>
        )}
      </div>
    </section>
  );
}
