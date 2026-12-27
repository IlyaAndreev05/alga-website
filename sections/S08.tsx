'use client';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Action';
import { Heading } from '@/components/ui/Primitives';

import { EstimateActions } from '@/components/EstimateActions';
import { InputField } from '@/components/FormField';

import Link from 'next/link';
import { useId, useState, useRef } from 'react';
import { operations, factors } from '@/config/tariffs';
import { calculator as t } from '@/config/calculator';
import {
  calculate,
  type ServiceRow,
  compareCosts,
  formatMoney,
  formatNumber,
  type CalculationInput,
  type Scheme,
  type WarehouseInput,
} from '@/lib/calculation';
import s from './S08.module.css';
import { tariffGroups } from '@/lib/tariffGroups';
import { trackGoal } from '@/lib/metrics';

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  integer?: boolean;
  error?: string;
  required?: boolean;
};

function QuantityInput({ id, label, value, onChange, integer, error, required = true }: FieldProps) {
  return (
    <InputField
      fieldClassName={s.field}
      label={label}
      error={error}
      aria-invalid={Boolean(error)}
      className="ym-disable-keys"
      id={id}
      required={required}
      type="text"
      inputMode={integer ? 'numeric' : 'decimal'}
      autoComplete="off"
      spellCheck={false}
      value={value}
      maxLength={18}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function PriceRow({ label, value }: { label: string; value: string }) {
  return (
    <div className={s.row}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function CalculationHeader({
  prefix,
  scheme,
  standalone,
}: {
  prefix: string;
  scheme?: Scheme;
  standalone: boolean;
}) {
  return (
    <>
      <Heading level={standalone ? 1 : 2} className={s.title} id={`${prefix}-title`}>
        {scheme ? t.title : t.warehouse.title}
      </Heading>
      {!scheme && <p className={s.intro}>{t.warehouse.intro}</p>}
      <nav className={s.links} aria-label={scheme ? t.navigation : t.warehouse.navigation}>
        {!standalone && scheme && (
          <Link href={'/calculator/?scheme=' + scheme}>Открыть калькулятор отдельно</Link>
        )}
        {!standalone && !scheme && <Link href="/warehouse-costs/">{t.warehouse.standalone}</Link>}
        <Link href="/prices/#rates">Тарифы и услуги</Link>
        {standalone ? (
          <Link href={scheme ? '/warehouse-costs/' : '/calculator/'}>
            {scheme ? t.compare : t.warehouse.back}
          </Link>
        ) : (
          <a href={scheme ? '#s07' : '#s08'}>{scheme ? t.compare : t.warehouse.back}</a>
        )}
      </nav>
    </>
  );
}
const cities = [
  'Казань',
  'Москва',
  'Рязань',
  'Санкт-Петербург (Шушары)',
  'Краснодар',
  'Тула',
  'Екатеринбург',
  'Новосибирск',
  'Сарапул',
  'Новосемейкино',
];
const product = (): ServiceRow => ({ id: 'volume', quantity: '', liters: '', days: '30', stock: '' });
export function Calculator({
  standalone = false,
  initialScheme = 'FBO',
}: {
  standalone?: boolean;
  initialScheme?: Scheme;
}) {
  const prefix = useId();
  const started = useRef(false),
    received = useRef(false);
  const [scheme, setScheme] = useState<Scheme>(initialScheme);
  const [items, setItems] = useState('');
  const [size, setSize] = useState('Средний');
  const [weekly, setWeekly] = useState('');
  const [jobs, setJobs] = useState<ServiceRow[]>([]);
  const [goods, setGoods] = useState<ServiceRow[]>([product()]);
  const [city, setCity] = useState('0');
  const [expanded, setExpanded] = useState(false);
  const fbs = scheme === 'FBS';
  const rows = fbs ? goods : jobs;
  const setRows = fbs ? setGoods : setJobs;
  const input: CalculationInput = { scheme, rows, weekly, items, size };
  const result = calculate(input);
  const change = (i: number, patch: Partial<ServiceRow>) =>
    setRows(rows.map((r, j) => (i === j ? { ...r, ...patch } : r)));
  const field = (i: number, k: keyof ServiceRow, label: string, integer = false) => {
    const key = i + '-' + k;
    const value = rows[i][k] ?? '';
    return (
      <QuantityInput
        key={key}
        id={prefix + key}
        label={label}
        integer={integer}
        required={k !== 'stock'}
        value={value}
        error={value ? result.errors[key] : undefined}
        onChange={(v) => change(i, { [k]: v })}
      />
    );
  };
  const remove = (i: number) => (
    <Button
      variant="plain"
      type="button"
      className={s.remove}
      aria-label={'Удалить ' + (fbs ? 'товар' : 'услугу') + ' ' + (i + 1)}
      onClick={() => setRows(rows.filter((_, j) => i !== j))}
    >
      <Trash2 size={20} />
    </Button>
  );
  const total = result.valid ? (result.total === null ? t.individual : formatMoney(result.total)) : '—';
  return (
    <section
      className={s.section}
      data-calculator=""
      id="s08"
      onChangeCapture={(event) => {
        if (event.target instanceof HTMLInputElement && event.target.type === 'search') return;

        if (!started.current) {
          started.current = true;
          trackGoal('calc_start');
        }
      }}
      onBlur={() => {
        if (
          started.current &&
          !received.current &&
          result.valid &&
          (scheme === 'FBS' || result.lines.length)
        ) {
          received.current = true;
          trackGoal('calc_result', { scheme: scheme === 'FBS' ? 'fbs' : 'fbo' });
        }
      }}
      aria-labelledby={`${prefix}-title`}
    >
      <div className={s.container}>
        <CalculationHeader prefix={prefix} scheme={scheme} standalone={standalone} />

        <div className={s.modes}>
          {(['FBO', 'FBS'] as const).map((x) => (
            <Button
              variant="plain"
              type="button"
              key={x}
              aria-pressed={scheme === x}
              onClick={() => setScheme(x)}
            >
              {x === 'FBO' ? 'Поставка FBO' : 'Заказы FBS'}
            </Button>
          ))}
        </div>
        <div className={s.layout}>
          <div className={s.entry}>
            {fbs ? (
              <>
                <h3>Обработка заказов со склада АЛГА</h3>
                <QuantityInput
                  id={prefix + 'weekly'}
                  label="Отгрузки за неделю по всем товарам, шт."
                  value={weekly}
                  integer
                  error={weekly ? result.errors.weekly : undefined}
                  onChange={setWeekly}
                />
                {goods.map((r, i) => (
                  <div className={s.service} key={i}>
                    <div className={s.row}>
                      <strong>Товар {i + 1}</strong>
                      {goods.length > 1 && remove(i)}
                    </div>
                    <div className={s.params}>
                      <label>
                        Как указать объём
                        <select
                          value={r.liters === undefined ? 'cm' : 'l'}
                          onChange={(e) =>
                            change(i, { liters: e.target.value === 'cm' ? undefined : '' })
                          }
                        >
                          <option value="l">В литрах</option>
                          <option value="cm">По габаритам</option>
                        </select>
                      </label>
                      {r.liters === undefined ? (
                        <>
                          {field(i, 'length', t.fields.length)}
                          {field(i, 'width', t.fields.width)}
                          {field(i, 'height', t.fields.height)}
                        </>
                      ) : (
                        field(i, 'liters', 'Объём единицы, л')
                      )}
                    </div>
                    <div className={s.params}>
                      {field(i, 'quantity', 'Отгрузки за месяц, шт.', true)}
                      {field(i, 'stock', 'Средний остаток, шт.', true)}
                      {Number(r.stock) > 0 && field(i, 'days', 'Дней хранения', true)}
                    </div>
                  </div>
                ))}
                <Button variant="light" onClick={() => setGoods([...goods, product()])}>
                  + Добавить товар
                </Button>
              </>
            ) : (
              <>
                <h3>01 · Ваш товар</h3>
                <div className={s.fields}>
                  <QuantityInput
                    id={prefix + 'items'}
                    label={t.fields.quantity}
                    value={items}
                    integer
                    error={items ? result.errors.items : undefined}
                    onChange={setItems}
                  />
                  <label>
                    Габарит товара
                    <select value={size} onChange={(e) => setSize(e.target.value)}>
                      {Object.keys(factors).map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                  </label>
                </div>
                {tariffGroups.map(({ name, operations: list }, index) => {
                  const selected = jobs
                    .map((r, i) => ({ i, op: list.find((o) => o.id === r.id) }))
                    .filter((x) => x.op);
                  const delivery = name === 'Доставка';
                  const choices = delivery
                    ? list.filter(
                        (o) =>
                          Math.floor((Number(o.id.slice(1)) - 79) / 2) === Number(city) ||
                          (city === 'pickup' && Number(o.id.slice(1)) < 79),
                      )
                    : list;
                  return (
                    <details className={s.group} key={name}>
                      <summary>
                        0{index + 2} · {name}
                        {selected.length > 0 && ` (${selected.length})`}
                      </summary>
                      {delivery && (
                        <label>
                          Направление
                          <select value={city} onChange={(e) => setCity(e.target.value)}>
                            {cities.map((c, i) => (
                              <option key={c} value={i}>
                                {c}
                              </option>
                            ))}
                            <option value="pickup">Забор груза</option>
                          </select>
                        </label>
                      )}
                      <select
                        aria-label={'Добавить: ' + name}
                        value=""
                        onChange={(e) => {
                          const op = operations.find((o) => o.id === e.target.value);
                          if (op)
                            setJobs([
                              ...jobs,
                              { id: op.id, quantity: op.unit.startsWith('шт') ? items : '', days: '1' },
                            ]);
                        }}
                      >
                        <option value="" disabled>
                          + Выберите услугу
                        </option>
                        {choices.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name} · {formatMoney(o.price * (o.adjustable ? factors[size] : 1))}
                          </option>
                        ))}
                      </select>
                      {selected.map(
                        ({ op, i }) =>
                          op && (
                            <div className={s.service} key={i}>
                              <div className={s.row}>
                                <strong>{op.name}</strong>
                                {remove(i)}
                              </div>
                              <div className={s.params}>
                                {field(
                                  i,
                                  'quantity',
                                  name === 'Хранение' ? 'Объём, м³' : 'Количество, ' + op.unit,
                                  !op.unit.includes('м³'),
                                )}
                                {name === 'Хранение' && field(i, 'days', 'Срок хранения, суток', true)}
                              </div>
                            </div>
                          ),
                      )}
                    </details>
                  );
                })}
              </>
            )}
          </div>
          <aside className={`${s.receipt} ${s.bill}`}>
            <Button
              variant="plain"
              type="button"
              className={s.bar}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Свернуть' : 'Ваша смета'} · {total} {expanded ? '−' : '+'}
            </Button>
            <div className={s.breakdown} data-open={expanded}>
              <h3>{t.receipt}</h3>
              {!rows.length ? (
                <p>Выберите услуги для поставки.</p>
              ) : !result.valid ? (
                <p>Заполните обязательные поля для расчёта.</p>
              ) : (
                <>
                  {result.lines.map((l, i) => (
                    <div key={i}>
                      <PriceRow
                        label={l.name}
                        value={l.amount === null ? t.unknown : formatMoney(l.amount)}
                      />
                      <small>
                        {l.detail && l.detail + ' · '}
                        {formatNumber(l.quantity)} {l.unit}
                        {l.rate !== null && ` × ${formatMoney(l.rate * l.factor)}`}
                        {l.discount > 0 && l.rate !== null && ` · скидка ${l.discount}%`}
                      </small>
                    </div>
                  ))}
                  {result.notes.map((n) => (
                    <p key={n}>{n}</p>
                  ))}
                  {result.total === null && result.knownSubtotal !== null && (
                    <PriceRow label={t.knownSubtotal} value={formatMoney(result.knownSubtotal)} />
                  )}
                  <div className={s.total} aria-live="polite">
                    <PriceRow label={fbs ? t.weekTotal : t.total} value={total} />
                  </div>
                  {result.perItem !== null && (
                    <PriceRow label={t.perItem} value={formatMoney(result.perItem)} />
                  )}
                  <EstimateActions input={input} result={result} standalone={false} />
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
export function WarehouseCalculator({ standalone = true }: { standalone?: boolean } = {}) {
  const prefix = `warehouse-${useId()}`;
  const [values, setValues] = useState<WarehouseInput>({
    rent: '',
    payroll: '',
    equipment: '',
    materials: '',
    other: '',
    fulfillment: '',
    extra: '',
  });
  const [requested, setRequested] = useState(false);
  const comparison = useRef<HTMLElement>(null);
  const result = compareCosts(values);
  const missingFulfillment = requested && !values.fulfillment.trim();
  const w = t.warehouse;
  const field = (key: keyof WarehouseInput) => (
    <QuantityInput
      key={key}
      id={`${prefix}-${key}`}
      label={w.fields[key]}
      required={key === 'fulfillment'}
      value={values[key]}
      error={
        key === 'fulfillment' && missingFulfillment
          ? 'Укажите стоимость услуг АЛГА.'
          : result.errors[key]
      }
      onChange={(value) => setValues((previous) => ({ ...previous, [key]: value }))}
    />
  );
  return (
    <section
      id={standalone ? undefined : 's07'}
      className={`${s.section} ${s.warehouse}`}
      data-calculator="warehouse"
      aria-labelledby={`${prefix}-title`}
    >
      <div className={s.container}>
        <CalculationHeader prefix={prefix} standalone={standalone} />
        <div className={s.grid}>
          <div className={s.entry}>
            <fieldset className={s.step}>
              <legend>{w.own}</legend>
              <p className={s.hint}>{w.ownHint}</p>
              <div className={s.fields}>
                {field('rent')}
                {field('payroll')}
                {field('equipment')}
                {field('materials')}
                {field('other')}
              </div>
            </fieldset>
            <fieldset className={s.step}>
              <legend>{w.outsource}</legend>
              <div className={s.fields}>
                {field('fulfillment')}
                {field('extra')}
              </div>
            </fieldset>
            <Button
              onClick={() => {
                setRequested(true);
                if (result.own !== null && result.outsource !== null) comparison.current?.focus();
                else {
                  const first =
                    Object.keys(result.errors)[0] ??
                    (!values.fulfillment.trim() ? 'fulfillment' : undefined);
                  if (first) document.getElementById(prefix + '-' + first)?.focus();
                }
              }}
            >
              Рассчитать
            </Button>
            {requested &&
              result.own === null &&
              !missingFulfillment &&
              !Object.keys(result.errors).length && (
                <p className="form-errors" role="alert">
                  Для сравнения добавьте хотя бы одну статью расходов своего склада.
                </p>
              )}
          </div>
          <aside
            ref={comparison}
            tabIndex={-1}
            className={s.receipt}
            aria-labelledby={`${prefix}-comparison`}
          >
            <Heading level={standalone ? 2 : 3} id={`${prefix}-comparison`}>
              {w.result}
            </Heading>
            <div className={`ym-hide-content ${s.summary}`} aria-live="polite" aria-atomic="true">
              {result.own === null || result.outsource === null ? (
                <p>{Object.keys(result.errors).length ? t.fixErrors : w.prompt}</p>
              ) : (
                <>
                  {(
                    [
                      [w.own, result.own],
                      [w.outsource, result.outsource],
                    ] as const
                  ).map(([label, amount]) => (
                    <div key={label} className={s.chartRow}>
                      <PriceRow label={label} value={formatMoney(amount)} />
                      <div className={s.track} aria-hidden="true">
                        <div
                          style={{
                            width: `${(amount / Math.max(result.own ?? 0, result.outsource ?? 0)) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className={s.total}>
                    {result.own === result.outsource ? (
                      <strong>{w.equal}</strong>
                    ) : (
                      <>
                        <span>{result.own > result.outsource ? w.outsourceWins : w.ownWins}</span>
                        <strong>{formatMoney(Math.abs(result.own - result.outsource))}</strong>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default function S08() {
  return <Calculator />;
}
