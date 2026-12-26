'use client';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Button } from '@/components/ui/Action';
import { Accordion, Heading } from '@/components/ui/Primitives';

import { EstimateActions } from '@/components/EstimateActions';
import picker from './OperationPicker.module.css';
import { InputField, FormErrors, RequiredMark } from '@/components/FormField';

import Link from 'next/link';
import { useId, useState, useRef } from 'react';
import { site } from '@/config/site';
import { tariffGroups } from '@/lib/tariffGroups';
import { tariffs } from '@/config/tariffs';
import { calculator as t } from '@/config/calculator';
import {
  calculate,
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

function Contacts() {
  return (
    <div className={s.contacts}>
      <a href={site.phoneHref}>{site.phone}</a>
      <a href={`mailto:${site.email}`}>{site.email}</a>
    </div>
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

const schemeOptions = (['FBO', 'FBS'] as const).map((value) => ({
  value,
  label: t.schemes[value].name,
}));
const initialInput: CalculationInput = {
  scheme: 'FBO',
  quantity: '1',
  incoming: '1',
  length: '10',
  width: '10',
  height: '10',
  stock: '0',
  weekly: '1',
  days: '1',
  operations: {},
};

function normalized(text: string) {
  return text.toLowerCase().replaceAll('ё', 'е').trim();
}

const includedInFbs = new Set([
  'PR9-XLSX-15',
  'PR9-XLSX-16',
  'PR9-XLSX-39',
  'PR9-XLSX-40',
  'PR9-XLSX-41',
]);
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

export function Calculator({
  standalone = false,
  initialScheme = 'FBO',
}: {
  standalone?: boolean;
  initialScheme?: Scheme;
}) {
  const prefix = useId();
  const [input, setInput] = useState<CalculationInput>({ ...initialInput, scheme: initialScheme });
  const [selected, setSelected] = useState<Record<Scheme, Record<string, string>>>({ FBO: {}, FBS: {} });
  const [query, setQuery] = useState('');
  const [selectedOnly, setSelectedOnly] = useState(false);
  const scheme = input.scheme;
  const started = useRef(false);
  const received = useRef(false);
  const operations = selected[scheme];
  const current = { ...input, operations };
  const result = calculate(current, tariffs);

  const search = normalized(query);
  const filtering = Boolean(search || selectedOnly);
  const picked = Object.keys(operations).length;
  const groups = tariffGroups
    .map(({ name, operations: services }) => {
      const available = services.filter((item) => scheme !== 'FBS' || !includedInFbs.has(item.id));
      const chosen = available.filter((item) => Object.hasOwn(operations, item.id));
      const items = (selectedOnly ? chosen : available).filter(
        (item) =>
          !search ||
          normalized([name, item.name, item.description].join(' ')).includes(search) ||
          result.errors['op-' + item.id],
      );
      return { name, count: chosen.length, items };
    })
    .filter((group) => group.items.length > 0);

  const field = (key: keyof typeof t.fields, label: string, integer = false) => (
    <QuantityInput
      key={key}
      id={`${prefix}-${key}`}
      label={label}
      value={input[key]}
      integer={integer}
      error={result.errors[key]}
      onChange={(value) => setInput((previous) => ({ ...previous, [key]: value }))}
    />
  );
  function updateOperation(id: string, value: string | null) {
    setSelected((previous) => {
      const next = { ...previous[scheme] };
      if (value === null) delete next[id];
      else next[id] = value;
      return { ...previous, [scheme]: next };
    });
  }
  return (
    <section
      className={s.section}
      data-calculator=""
      id="s08"
      onChangeCapture={() => {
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
        <div className={s.grid}>
          <div className={s.entry}>
            <RequiredHint />
            <fieldset className={s.step}>
              <legend>{t.steps.scheme}</legend>
              <SegmentedControl<Scheme>
                name={`${prefix}-scheme`}
                label={t.steps.scheme}
                value={scheme}
                options={schemeOptions}
                onChange={(value) => {
                  received.current = false;
                  setQuery('');
                  setSelectedOnly(false);
                  trackGoal('calc_step', { step_id: 'scheme', scheme: value === 'FBS' ? 'fbs' : 'fbo' });
                  setInput((previous) => ({ ...previous, scheme: value }));
                }}
              />
              <p className={s.hint}>{t.schemes[scheme].description}</p>
            </fieldset>
            <CalculationErrors errors={result.errors} prefix={prefix} />
            <fieldset className={s.step}>
              <legend>{t.steps.goods}</legend>
              <p className={s.hint}>{t.schemes[scheme].hint}</p>
              {scheme === 'FBO' ? (
                <div className={s.fields}>
                  {field('quantity', t.fields.quantity, true)}
                  {field('incoming', t.fields.incoming)}
                </div>
              ) : (
                <>
                  <div className={s.fields}>
                    {field('quantity', t.fields.quantity, true)}
                    {field('weekly', t.fields.weekly, true)}
                    {field('stock', t.fields.stock, true)}
                    {Number(input.stock) > 0 && field('days', t.fields.days, true)}
                  </div>
                  <div className={s.dimensions}>
                    {field('length', t.fields.length)}
                    {field('width', t.fields.width)}
                    {field('height', t.fields.height)}
                  </div>
                  <p className={s.hint}>{t.storageHint}</p>
                </>
              )}
            </fieldset>
            {tariffGroups.length > 0 && (
              <fieldset className={s.step}>
                <legend>{t.steps.operations}</legend>
                <p className={s.hint}>{t.operationHint}</p>
                <p className={s.hint}>
                  Цены учитывают размер товара из прайса. Чтобы изменить размер или количество, выберите
                  услугу.
                </p>
                <div className={picker.filters}>
                  <InputField
                    type="search"
                    label="Поиск услуг"
                    placeholder="Например, маркировка"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                  <Button
                    variant="plain"
                    aria-pressed={selectedOnly}
                    onClick={() => setSelectedOnly(!selectedOnly)}
                  >
                    Выбранные ({picked})
                  </Button>
                </div>
                {filtering && (
                  <p role="status" className={s.hint}>
                    {groups.length
                      ? 'Найдено услуг: ' + groups.reduce((sum, group) => sum + group.items.length, 0)
                      : selectedOnly && !picked
                        ? 'Пока нет выбранных услуг.'
                        : 'Услуги не найдены.'}{' '}
                    <Button
                      variant="plain"
                      className={picker.jump}
                      onClick={() => {
                        setQuery('');
                        setSelectedOnly(false);
                      }}
                    >
                      Показать все
                    </Button>
                  </p>
                )}
                {groups.map(({ name: group, items, count }) => {
                  return (
                    <Accordion
                      key={group + String(filtering)}
                      open={filtering || undefined}
                      className={s.group}
                      title={
                        <>
                          {group}
                          {count > 0 && <span className={s.count}>{count}</span>}
                        </>
                      }
                    >
                      {items.map((operation) => {
                        const checked = Object.prototype.hasOwnProperty.call(operations, operation.id);
                        const key = `op-${operation.id}`;
                        const price = operation.price;
                        return (
                          <div key={operation.id} className={s.operation}>
                            <div className={s.operationName}>
                              <label>
                                <input
                                  className="ym-disable-keys"
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(event) =>
                                    updateOperation(operation.id, event.target.checked ? '1' : null)
                                  }
                                />
                                <span>
                                  {operation.name}
                                  <small className={picker.price}>
                                    {price === null
                                      ? t.unknown
                                      : formatMoney(price) + ' / ' + operation.unit}
                                  </small>
                                </span>
                              </label>
                              <Link
                                aria-label={t.details + ' · ' + operation.name}
                                href={`/prices#${operation.id.toLowerCase()}`}
                              >
                                {t.details}
                              </Link>
                            </div>
                            {checked && (
                              <div className={picker.quantity}>
                                <QuantityInput
                                  id={`${prefix}-${key}`}
                                  label={t.operationQuantity(operation.name, operation.unit)}
                                  value={operations[operation.id] ?? ''}
                                  error={result.errors[key]}
                                  onChange={(value) => updateOperation(operation.id, value)}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </Accordion>
                  );
                })}
              </fieldset>
            )}
            <a className={picker.jump} href={'#' + prefix + '-receipt'}>
              Перейти к смете
            </a>
          </div>
          <aside className={s.receipt} aria-labelledby={`${prefix}-receipt`}>
            <Heading level={2} tabIndex={-1} id={`${prefix}-receipt`}>
              {t.receipt}
            </Heading>
            <div aria-live="polite" aria-atomic="true" className={`ym-hide-content ${s.summary}`}>
              {!result.valid ? (
                <p>{t.fixErrors}</p>
              ) : (
                <>
                  <PriceRow label={t.scheme} value={t.schemes[scheme].name} />
                  {result.metrics.map((metric) => (
                    <PriceRow key={metric.label} {...metric} />
                  ))}
                  {result.lines.map((line) => (
                    <div className={s.line} key={line.id}>
                      <PriceRow
                        label={line.name}
                        value={line.amount === null ? t.unknown : formatMoney(line.amount)}
                      />

                      <small>
                        {t.lineQuantity(formatNumber(line.quantity), line.unit)}
                        {line.rate !== null && ' × ' + formatMoney(line.rate)}
                      </small>
                    </div>
                  ))}
                  {result.knownSubtotal !== null && result.total === null && (
                    <PriceRow label={t.knownSubtotal} value={formatMoney(result.knownSubtotal)} />
                  )}
                  {result.perItem !== null && (
                    <PriceRow label={t.perItem} value={formatMoney(result.perItem)} />
                  )}
                  {result.lines.length > 0 && (
                    <div className={s.total}>
                      <span>{scheme === 'FBS' ? t.weekTotal : t.total}</span>
                      <strong>{result.total === null ? t.individual : formatMoney(result.total)}</strong>
                    </div>
                  )}
                  {result.notes.map((note) => (
                    <p className={s.hint} key={note}>
                      {note}
                    </p>
                  ))}
                </>
              )}
            </div>
            {result.valid && result.lines.length > 0 && (
              <EstimateActions standalone={standalone} input={current} result={result} />
            )}
            <Contacts />
            <div className={s.code} aria-hidden="true" />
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
            <p className={s.hint}>{w.note}</p>
            <Contacts />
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
