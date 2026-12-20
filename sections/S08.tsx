'use client';

import { useState, useEffect, useRef } from 'react';
import { ArrowDownRight, Download, ReceiptText, Search, X } from 'lucide-react';
import {
  discountSteps,
  groups,
  lookup,
  money,
  parseTask,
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

const t = {
  title: 'Калькулятор фулфилмента',
  intro: 'Выберите работы из прайса и укажите объём партии.',
  priceList: 'Полный прайс-лист',
  source: 'Скачать тарифы в CSV',
  mode: 'Схема отгрузки',
  fbo: 'Партия на склад',
  fbs: 'Заказы покупателям',
  desc: 'Описать словами',
  regular: 'По параметрам',
  description: 'Товар, количество и работы',
  prompt: 'Упаковать 300 футболок в пакеты и наклеить этикетки',
  parse: 'Рассчитать по описанию',
  check: 'Сверьте работы в смете. Если чего-то не хватает, дополните описание.',
  unclear: 'Напишите, сколько товаров в партии и какие работы нужны.',
  unrecognized: 'Не удалось определить работы. Уточните, нужна ли приёмка, упаковка, проверка или маркировка.',
  pending: 'Обновите смету по новому описанию.',
  missingDays: 'Добавьте в описание срок хранения в сутках.',
  tiers: 'Категория определяется по фактическому объёму одной упаковки.',
  extras: 'Фиксацию крышек нужно оценить отдельно. Она не входит в расчёт.',
  boxes: 'Укладка учтена. Для покупки коробов добавьте их размер и количество в режиме «По параметрам».',
  delivery: 'Для расчёта доставки укажите направление и количество мест в режиме «По параметрам».',
  packing: 'Стоимость упаковки в ставку FBS по объёму не включена.',
  missingQty: 'Укажите, сколько штук в партии.',
  comparison: 'Из сравнения перенесены количество, пакет с клапаном M и маркировка.',
  qty: 'Количество, шт.',
  unit: 'За штуку',
  total: 'За партию',
  jobs: 'Работы и материалы',
  fee: 'Цена с учётом габарита',
  volume: 'Объём одной упаковки, л',
  days: 'Хранение, суток',
  included: 'В ставку входят приёмка, сборка, маркировка, сканирование КИЗ и отгрузка.',
  price: 'По объёму',
  dimension: 'По габаритам',
  sizeLabel: 'Сумма трёх сторон и вес',
  sizeNote: 'Только сборка. Выберите категорию, в которую товар входит и по размеру, и по весу.',
  otherSize: 'Больше 60 см или 5 кг',
  store: 'Хранение',
  liter: 'за литр в сутки',
  applied: 'Согласованная скидка на работы',
  full: 'Без скидки',
  find: 'Найти услугу или город',
  notFound: 'Такой позиции нет в прайсе. Уточните стоимость отдельно.',
  choose: 'Отметьте работы в одной из категорий.',
  selected: 'Выбрано',
  clear: 'Снять выбор',
  dimensions: 'Габарит',
  count: 'Объём или количество',
  scale: 'Множитель к ставке',
  sum: 'Смета',
  copy: 'Обсудить расчёт',
  save: 'Скачать смету',
  back: 'К смете',
  no: 'Проверьте параметры',
  estimate: 'Включены только выбранные позиции. Закрепим стоимость до приёмки товара.',
  descMode: 'Способ ввода',
  id: 'АЛГА',
  empty: 'Выберите категорию по объёму или запросите индивидуальную ставку.',
  period: 'Для хранения по FBO уточните расчётный период до оплаты.',
  min: 'л и меньше',
  per: 'за шт.',
  equal: '×',
};
const types = ['FBO', 'FBS'] as const;
const start = (task: string): Input => {
  const input = parseTask(task);
  return {
    ...input,
    qty: task ? input.qty : '100',
    days: input.days || (/хранени/i.test(task) && !/без хранения/i.test(task) ? '' : '0'),
    selection: task ? input.selection : { 44: {}, 16: {} },
    bySize: false,
    discount: 0,
    size: 40,
  };
};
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

export function Calculator({
  task = '',
  standalone = false,
  initialScheme = 'FBO',
}: {
  task?: string;
  standalone?: boolean;
  initialScheme?: Input['mode'];
}) {
  const Heading = standalone ? 'h1' : 'h2';
  const [form, setForm] = useState<Input>(() => (task ? start(task) : { ...start(''), mode: initialScheme }));
  const [draft, setDraft] = useState(task);
  const [textMode, setTextMode] = useState(Boolean(task));
  const [applied, setApplied] = useState(task);
  const [compared, setCompared] = useState(false);
  const pending = textMode && (!draft.trim() || draft.trim() !== applied.trim());
  const [find, setFind] = useState('');
  const [group, setGroup] = useState(task && Object.keys(form.selection).length ? t.selected : groups[0]);
  const { mode, qty, volume, days, selection, bySize, size, discount } = form;
  const result = pending
    ? { lines: [], total: 0, perItem: 0, error: !draft.trim() ? t.unclear : t.pending }
    : quote(form);
  const error = textMode && !pending && result.error
    ? (!qty && t.missingQty) ||
      (mode === 'FBO' && !Object.keys(selection).length && t.unrecognized) ||
      (mode === 'FBS' && volume && !days && t.missingDays) ||
      result.error
    : result.error;
  const packageMode = mode === 'FBS' && !bySize;
  const chosen = Object.keys(selection).map(Number);
  const tier = tiers.find((t) => valueOf(volume) <= t.max && valueOf(volume) > 0);
  const receipt = useRef<HTMLElement>(null);
  const patch = (obj: Partial<Input>) => {
    setCompared(false);
    setApplied('');
    setForm((old) => ({ ...old, ...obj }));
  };
  useEffect(() => {
    if (standalone) return;
    function compare(event: Event) {
      const qty = (event as CustomEvent<string>).detail;
      setForm({ ...start(''), qty });
      setTextMode(false);
      setCompared(true);
      setFind('');
      setGroup(t.selected);
      setDraft('');
      setApplied('');
    }
    window.addEventListener('alga:comparison', compare);
    return () => window.removeEventListener('alga:comparison', compare);
  }, [standalone]);
  function change(id: number, edit?: Edit) {
    const sel = { ...selection };
    if (edit) sel[id] = { ...sel[id], ...edit };
    else delete sel[id];
    patch({ selection: sel });
  }
  function analyze() {
    setCompared(false);
    const next = start(draft.trim());
    setForm(next);
    setApplied(draft.trim());
    setFind('');
    setGroup(Object.keys(next.selection).length ? t.selected : groups[0]);
  }
  const notes = [
    mode === 'FBO' && /фиксаци[яию] крышек/i.test(applied) && t.extras,
    mode === 'FBO' && selection[27] && !selection[65] && !selection[66] && t.boxes,
    mode === 'FBO' && /отгруз|достав/i.test(applied) && !chosen.some((id) => id >= 79) && t.delivery,
    packageMode && /упаковк|упаковать/i.test(applied) && !/без упаковки/i.test(applied) && t.packing,
  ].filter((note): note is string => Boolean(note));
  const taskText = [
    t.id + ' · ' + mode + ' · ' + qty + ' шт.',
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
        <div className={s.links}>
          <a href={publicPath('/prices/')}>{t.priceList}</a>
          <a href={publicPath('/prices/alga.csv')} download="ALGA.csv">
            <Download aria-hidden size={16} /> {t.source}
          </a>
        </div>
        <div className={s.grid}>
          <div className={s.entry} style={textMode ? { gridColumn: "1 / -1" } : undefined}>
            <div className={s.modes} role="group" aria-label={t.descMode}>
              {[false, true].map((m) => (
                <button key={String(m)} aria-pressed={m === textMode} onClick={() => setTextMode(m)}>
                  {m ? t.desc : t.regular}
                </button>
              ))}
            </div>
            {compared && !textMode && <p role="status">{t.comparison}</p>}
            {textMode && (
              <section className="development-preview">
                <div inert>
                  <div className={s.prompt}>
                    <label htmlFor="s08-text">{t.description}</label>
                    <textarea
                      id="s08-text"
                      rows={4}
                      placeholder={t.prompt}
                      value={draft}
                      maxLength={500}
                      onChange={(e) => setDraft(e.target.value)}
                    />
                    <button type="button" className="btn" disabled={!draft.trim()} onClick={analyze}>
                      {t.parse}
                      <ArrowDownRight aria-hidden size={18} />
                    </button>
                    {!error && <p role="status">{t.check}</p>}
                  </div>
                </div>
                <strong role="status">В разработке</strong>
              </section>
            )}
            {!textMode && (
              <>
                <div className={s.schemes} role="group" aria-label={t.mode}>
                  {types.map((k) => (
                    <button key={k} aria-pressed={mode === k} onClick={() => patch({ mode: k })}>
                      <b>{k}</b>
                      <span>{k === 'FBO' ? t.fbo : t.fbs}</span>
                    </button>
                  ))}
                </div>
                {mode === 'FBS' && (
                  <div className={s.modes}>
                    {[false, true].map((b) => (
                      <button key={String(b)} aria-pressed={bySize === b} onClick={() => patch({ bySize: b })}>
                        {b ? t.dimension : t.price}
                      </button>
                    ))}
                  </div>
                )}
                <div className={s.columns}>
                  <label>
                    {t.qty}
                    <input
                      id="s08-qty"
                      inputMode="numeric"
                      value={qty}
                      maxLength={6}
                      onChange={(e) => patch({ qty: e.target.value })}
                    />
                  </label>
                  {packageMode && (
                    <>
                      <label>
                        {t.volume}
                        <input
                          id="s08-volume"
                          inputMode="decimal"
                          value={volume}
                          maxLength={11}
                          onChange={(e) => patch({ volume: e.target.value })}
                        />
                      </label>
                      <label>
                        {t.days}
                        <input
                          id="s08-days"
                          inputMode="numeric"
                          value={days}
                          maxLength={4}
                          onChange={(e) => patch({ days: e.target.value })}
                        />
                      </label>
                      <label>
                        {t.applied}
                        <select value={discount} onChange={(e) => patch({ discount: Number(e.target.value) })}>
                          {discountSteps.map((n) => (
                            <option key={n} value={n}>
                              {n ? n + '%' : t.full}
                            </option>
                          ))}
                        </select>
                      </label>
                    </>
                  )}
                  {mode === 'FBS' && bySize && (
                    <label>
                      {t.sizeLabel}
                      <select value={size} onChange={(e) => patch({ size: Number(e.target.value) })}>
                        {[39, 40, 41].map((id) => (
                          <option key={id} value={id}>
                            {lookup(id).name}
                          </option>
                        ))}
                        <option value={0}>{t.otherSize}</option>
                      </select>
                    </label>
                  )}
                </div>
                {mode === 'FBS' ? (
                  bySize ? (
                    <p className="small">{size ? t.sizeNote : t.empty}</p>
                  ) : (
                    <>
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
                      <p className="small">
                        {t.store} · {money(storageRate)} {t.liter}
                      </p>
                    </>
                  )
                ) : (
                  <>
                    <div className={s.tools}>
                      <h3>{t.jobs}</h3>
                      <button
                        onClick={() => {
                          patch({ selection: {} });
                          setFind('');
                          setGroup(groups[0]);
                        }}
                      >
                        {t.clear}
                      </button>
                    </div>
                    <div className={s.filters}>
                      <select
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
                                  {r.unit}
                                  <input
                                    aria-label={t.count + ' · ' + r.name + ' · ' + r.unit}
                                    inputMode={r.unit === 'м³' ? 'decimal' : 'numeric'}
                                    maxLength={11}
                                    value={edit.count ?? ''}
                                    placeholder={edit.count === '' ? t.count : r.unit === 'шт.' ? qty : '1'}
                                    onChange={(e) => change(r.id, { count: e.target.value || undefined })}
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
              </>
            )}
          </div>
          {!textMode && (
            <>
              <button className={s.compact} onClick={() => receipt.current?.scrollIntoView({ block: 'start' })}>
                {t.back} <b>{error ? (textMode ? '' : t.no) : money(result.total)}</b> ↓
              </button>
              <aside ref={receipt} className={s.receipt} aria-label={t.sum}>
                <div className={s.row}>
                  <h3>
                    {t.sum}{!pending && ' · ' + mode}
                  </h3>
                  <ReceiptText size={30} aria-hidden />
                </div>
                {error ? (
                  <p role={pending ? 'status' : 'alert'}>{error}</p>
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
                          {!textMode && mode === 'FBO' && i < chosen.length && (
                            <button aria-label={'Убрать ' + l.label} onClick={() => change(chosen[i])}>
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
                    ))}
                    <button
                      type="button"
                      className="btn"
                      onClick={() => window.dispatchEvent(new CustomEvent('alga:request', { detail: taskText }))}
                    >
                      {t.copy}
                    </button>
                    <button type="button" className={s.save} onClick={download}>
                      <Download aria-hidden size={18} />
                      {t.save}
                    </button>
                    <small>{t.estimate}</small>
                  </>
                )}
                <div aria-hidden className={s.code} />
              </aside>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
