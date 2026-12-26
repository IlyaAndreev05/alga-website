'use client';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Action';
import { Heading } from '@/components/ui/Primitives';

import { EstimateActions } from '@/components/EstimateActions';
import { SelectControl, InputField, FormErrors, RequiredMark } from '@/components/FormField';

import Link from 'next/link';
import { useId, useState, useRef } from 'react';
import { tariffs } from '@/config/tariffs';
import { calculator as t } from '@/config/calculator';
import {
  calculate,
  services,
  isFbs,
  adjustable,
  type ServiceRow,
  compareCosts,
  formatMoney,
  formatNumber,
  type CalculationInput,
  type Scheme,
  type WarehouseInput,
} from '@/lib/calculation';
import s from './S08.module.css';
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
      <p className={s.intro}>{scheme ? t.intro : t.warehouse.intro}</p>
      <nav className={s.links} aria-label={scheme ? t.navigation : t.warehouse.navigation}>
        {!standalone && scheme && (
          <Link href={'/calculator/?scheme=' + scheme}>Открыть калькулятор отдельно</Link>
        )}
        {!standalone && !scheme && <Link href="/warehouse-costs/">{t.warehouse.standalone}</Link>}
        <Link href="/prices/#method">{t.prices}</Link>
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
function CalculationErrors({ prefix, errors }: { prefix: string; errors: Record<string, string> }) {
  return <FormErrors title={t.errors.title} className={s.errors} errors={errors} prefix={prefix} />;
}

const dimensions = { length: '20', width: '10', height: '5' };
const examples: Record<string, ServiceRow[]> = {
  'Косметика · FBS': [
    { id: 'volume', quantity: '10000', ...dimensions },
    { id: 'stock', quantity: '5000', days: '30', ...dimensions },
    { id: 'X10', quantity: '5' },
    { id: 'X48', quantity: '2000' },
  ],
  Хранение: [{ id: 'X5', quantity: '20', days: '30' }],
  Маркировка: [{ id: 'X16', quantity: '5000' }],
  'Кросс-докинг': [
    { id: 'X10', quantity: '10' },
    { id: 'X9', quantity: '10' },
  ],
  'Доставка в Москву': [{ id: 'X81', quantity: '4' }],
  Комплекты: [{ id: 'X23', quantity: '2000' }],
};
const groups = Array.from(new Set(services.map((service) => service.group)));
const blank = (id: string): ServiceRow => ({ id, quantity: '', days: '30' });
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
  const [rows, setRows] = useState<ServiceRow[]>([blank(initialScheme === 'FBS' ? 'volume' : 'X16')]);
  const [weekly, setWeekly] = useState('0'),
    [items, setItems] = useState('');
  const [extra, setExtra] = useState(false);
  const scheme = rows.some((r) => isFbs(r.id)) ? 'FBS' : 'FBO';
  const input: CalculationInput = { scheme, rows, weekly, items, extra };
  const result = calculate(input);
  const [edited, setEdited] = useState(false);
  function load(name: string) {
    if (edited && !window.confirm('Заменить текущую смету примером?')) return;
    setRows(examples[name]);
    setWeekly(examples[name].some((r) => r.id === 'volume') ? '2300' : '0');
    setItems('');
    setExtra(false);
    setEdited(false);
  }
  function update(i: number, r: ServiceRow) {
    setRows(rows.map((row, j) => (i === j ? r : row)));
  }
  return (
    <section
      className={s.section}
      data-calculator=""
      id="s08"
      onChangeCapture={() => {
        setEdited(true);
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
        <div className={s.entry}>
          <div className={s.examples}>
            <strong>Примеры смет</strong>
            {Object.keys(examples).map((name) => (
              <Button variant="light" key={name} onClick={() => load(name)}>
                {name}
              </Button>
            ))}
          </div>
          <div className={s.fields}>
            {rows.some((r) => r.id === 'volume') && (
              <QuantityInput
                id={prefix + '-weekly'}
                label={t.fields.weekly}
                integer
                value={weekly}
                onChange={setWeekly}
                error={result.errors.weekly}
              />
            )}
            {scheme === 'FBS' && (
              <Button
                variant="light"
                onClick={() => {
                  const { length, width, height } = rows.find((r) => isFbs(r.id))!;
                  setRows([...rows, { ...blank('stock'), length, width, height }]);
                  setEdited(true);
                }}
              >
                Добавить хранение с этими габаритами
              </Button>
            )}
            {scheme === 'FBO' && (
              <QuantityInput
                id={prefix + '-items'}
                label="Товаров в партии, шт. (для цены за единицу)"
                required={false}
                integer
                value={items}
                onChange={setItems}
                error={result.errors.items}
              />
            )}
            {rows.some((r) => adjustable(r.id) || r.id === 'dimensions') && (
              <label className={s.toggle}>
                <input type="checkbox" checked={extra} onChange={(e) => setExtra(e.target.checked)} />
                <span>Скидка {tariffs.extra}% на складские работы по договору</span>
              </label>
            )}
          </div>
          <p className={s.hint}>
            Коэффициент по габариту складской работы —{' '}
            {tariffs.factors.map((f) => f.name.toLowerCase() + ' × ' + formatNumber(f.value)).join(', ')}
            .
          </p>
          <RequiredHint />
          {edited && <CalculationErrors prefix={prefix} errors={result.errors} />}
          <div className={s.sheet} role="table" aria-label="Услуги">
            <div className={s.columns} role="row">
              {['Услуга и метод', 'Количество', 'Тариф', 'Коэфф.', 'Скидка', 'Итого', ''].map((x) => (
                <span key={x} role="columnheader">
                  {x}
                </span>
              ))}
            </div>
            {rows.map((r, i) => {
              const line = result.lines[i];
              const op = services.find((o) => o.id === r.id)!;
              const storage = ['P7', 'stock', 'X5'].includes(r.id);
              const field = (key: keyof ServiceRow, label: string, integer = false) => (
                <QuantityInput
                  id={prefix + '-' + i + '-' + key}
                  label={label}
                  integer={integer}
                  value={r[key] ?? ''}
                  onChange={(value) => update(i, { ...r, [key]: value })}
                  error={edited ? result.errors[i + '-' + key] : undefined}
                />
              );
              const incomplete = Object.keys(result.errors).some(
                (k) => k.startsWith(i + '-') || (k === 'weekly' && r.id === 'volume'),
              );
              const money = (n: number | null) =>
                incomplete ? '—' : n === null ? t.unknown : formatMoney(n);
              return (
                <div key={i} className={s.service} role="rowgroup">
                  <div className={s.columns} role="row">
                    <div role="cell">
                      <SelectControl
                        aria-label={'Услуга ' + (i + 1)}
                        value={r.id}
                        onChange={(e) => update(i, blank(e.target.value))}
                      >
                        {groups.map((group) => (
                          <optgroup key={group} label={group}>
                            {services
                              .filter((o) => o.group === group)
                              .map((o) => (
                                <option
                                  key={o.id}
                                  value={o.id}
                                  disabled={rows.some(
                                    (other, j) =>
                                      i !== j && isFbs(other.id) && isFbs(o.id) && o.id !== other.id,
                                  )}
                                >
                                  {[o.name, o.description].filter(Boolean).join(' · ')}
                                </option>
                              ))}
                          </optgroup>
                        ))}
                      </SelectControl>
                      <small>
                        {op.group}
                        {op.description ? ' · ' + op.description : ''}
                      </small>
                    </div>
                    <div role="cell">
                      {field(
                        'quantity',
                        storage
                          ? r.id === 'stock'
                            ? 'Остаток, шт.'
                            : r.id === 'P7'
                              ? 'Объём, л'
                              : 'Объём, м³'
                          : isFbs(r.id)
                            ? 'За месяц, шт.'
                            : op.unit,
                        !['X5', 'P7', 'X7'].includes(r.id),
                      )}
                    </div>
                    <div role="cell">
                      <small>Тариф</small>
                      {isFbs(r.id) ? money(line.rate) : formatMoney(line.rate ?? 0)}
                    </div>
                    <div role="cell">
                      <small>Коэфф.</small>
                      {adjustable(r.id) || r.id === 'dimensions' ? (
                        <SelectControl
                          aria-label={'Габарит ' + (i + 1)}
                          value={r.size ?? 'Средний'}
                          onChange={(e) => update(i, { ...r, size: e.target.value })}
                        >
                          {tariffs.factors.map((f) => (
                            <option key={f.name} value={f.name}>
                              × {formatNumber(f.value)}
                            </option>
                          ))}
                        </SelectControl>
                      ) : (
                        '1'
                      )}
                    </div>
                    <div role="cell">
                      <small>Скидка</small>
                      {line.discount}%
                    </div>
                    <strong role="cell">
                      <small>Итого</small>
                      {money(line.amount)}
                    </strong>
                    <div role="cell">
                      <Button
                        variant="plain"
                        aria-label={'Удалить услугу ' + (i + 1)}
                        onClick={() => {
                          setRows(rows.filter((_, j) => i !== j));
                          setEdited(true);
                        }}
                      >
                        <Trash2 size={20} />
                      </Button>
                    </div>
                  </div>
                  {(storage || isFbs(r.id)) && (
                    <div role="row">
                      <div role="cell" className={s.params}>
                        {(isFbs(r.id) || r.id === 'stock') && (
                          <>
                            {field('length', t.fields.length)}
                            {field('width', t.fields.width)}
                            {field('height', t.fields.height)}
                          </>
                        )}
                        {r.id === 'dimensions' && field('weight', 'Вес, кг')}
                        {storage && field('days', t.fields.days, true)}
                        {!incomplete && (
                          <strong>
                            {storage
                              ? formatNumber(line.quantity) + ' ' + line.unit
                              : line.name + ' · ' + line.detail}
                          </strong>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className={s.examples}>
            <Button
              onClick={() => {
                setRows([...rows, blank('X16')]);
                setEdited(true);
              }}
            >
              + Добавить услугу
            </Button>
            {scheme === 'FBS' && (
              <Button
                variant="light"
                onClick={() => {
                  const { length, width, height } = rows.find((r) => isFbs(r.id))!;
                  setRows([...rows, { ...blank('stock'), length, width, height }]);
                  setEdited(true);
                }}
              >
                Добавить хранение с этими габаритами
              </Button>
            )}
            {scheme === 'FBO' && (
              <Button
                variant="light"
                onClick={() => {
                  setRows([
                    ...(rows.length === 1 && !rows[0].quantity && rows[0].id === 'X16' ? [] : rows),
                    blank('volume'),
                  ]);
                  setEdited(true);
                }}
              >
                Добавить сборку FBS
              </Button>
            )}
          </div>
          {rows.some((r) => r.id === 'volume') && (
            <p className={s.hint}>
              В тариф FBS по объёму уже входят приёмка, маркировка и отгрузка. Добавляйте их отдельно
              только для других товаров.
            </p>
          )}
          <aside className={s.receipt}>
            <Heading level={standalone ? 2 : 3}>{t.receipt}</Heading>
            <div aria-live="polite">
              {result.valid ? (
                <>
                  {result.lines.map((l, i) => (
                    <div key={i}>
                      <PriceRow
                        label={
                          l.name +
                          ' · ' +
                          formatNumber(l.quantity) +
                          ' ' +
                          l.unit +
                          ' × ' +
                          (l.rate === null ? t.unknown : formatMoney(l.rate)) +
                          (l.factor !== 1 ? ' × ' + formatNumber(l.factor) : '')
                        }
                        value={l.amount === null ? t.unknown : formatMoney(l.amount + l.saving)}
                      />
                      {l.discount > 0 && (
                        <PriceRow
                          label={'Скидка ' + (rows[i].id === 'volume' ? 'FBS ' : '') + l.discount + '%'}
                          value={'−' + formatMoney(l.saving)}
                        />
                      )}
                    </div>
                  ))}
                  {result.notes.map((n) => (
                    <p key={n}>{n}</p>
                  ))}
                  <div className={s.total}>
                    <span>
                      {result.total === null
                        ? t.knownSubtotal
                        : scheme === 'FBS'
                          ? t.weekTotal
                          : t.total}
                    </span>
                    <strong>{formatMoney(result.knownSubtotal ?? 0)}</strong>
                  </div>
                  {result.perItem !== null && (
                    <PriceRow label={t.perItem} value={formatMoney(result.perItem)} />
                  )}
                </>
              ) : (
                <p>Выберите услуги и заполните обязательные поля.</p>
              )}
            </div>
            {result.valid && <EstimateActions input={input} result={result} standalone={standalone} />}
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
  const result = compareCosts(values);
  const w = t.warehouse;
  const field = (key: keyof WarehouseInput) => (
    <QuantityInput
      key={key}
      id={`${prefix}-${key}`}
      label={w.fields[key]}
      required={key === 'fulfillment'}
      value={values[key]}
      error={result.errors[key]}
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
            <RequiredHint />
            <CalculationErrors errors={result.errors} prefix={prefix} />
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
              <p className={s.hint}>{w.outsourceHint}</p>
              <div className={s.fields}>
                {field('fulfillment')}
                {field('extra')}
              </div>
            </fieldset>
          </div>
          <aside className={s.receipt} aria-labelledby={`${prefix}-comparison`}>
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

function RequiredHint() {
  return (
    <p className={s.hint}>
      <RequiredMark /> {t.required}
    </p>
  );
}
