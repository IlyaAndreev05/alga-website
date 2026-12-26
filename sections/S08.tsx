'use client';

import LeadForm from '@/components/LeadForm';

import Link from 'next/link';
import { Fragment, useId, useState, useRef } from 'react';
import { site } from '@/config/site';
import { tariffs } from '@/config/tariffs';
import { calculator as t } from '@/config/calculator';
import { calculate, compareCosts, formatMoney, formatNumber, type CalculationInput, type Scheme, type WarehouseInput } from '@/lib/calculation';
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

function Field({ id, label, value, onChange, integer, error, required = true }: FieldProps) {
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      <input className="ym-disable-keys" id={id} required={required} type="text" inputMode={integer ? 'numeric' : 'decimal'} autoComplete="off" spellCheck={false}
        value={value} maxLength={18} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)} />

    </div>
  );
}

function Errors({ errors, prefix }: { errors: Record<string, string>; prefix: string }) {
  const entries = Object.entries(errors);
  if (!entries.length) return null;
  return (
    <div className={s.errors} role="alert">
      <strong>{t.errors.title}</strong>
      <ul>{entries.map(([key, message]) => (
        <li key={key} id={`${prefix}-${key}-error`}>
          <a href={`#${prefix}-${key}`} onClick={(event) => {
            const field = document.getElementById(`${prefix}-${key}`);
            if (!field) return;
            event.preventDefault();
            const details = field.closest('details');
            if (details) details.open = true;
            field.focus();
            field.scrollIntoView({ block: 'center' });
          }}>{message}</a>
        </li>
      ))}</ul>
    </div>
  );
}

function Contacts() {
  return <div className={s.contacts}><a href={site.phoneHref}>{site.phone}</a><a href={`mailto:${site.email}`}>{site.email}</a></div>;
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className={s.row}><span>{label}</span><strong>{value}</strong></div>;
}


const initialInput: CalculationInput = {
  scheme: 'FBO', quantity: '1', incoming: '1', length: '10', width: '10', height: '10', stock: '0', weekly: '1', days: '1', operations: {},
};
const groups = Array.from(new Set(tariffs.operations.map((operation) => operation.group)));
const includedInFbs: Record<string, true> = { 'PR9-XLSX-15': true, 'PR9-XLSX-16': true, 'PR9-XLSX-39': true, 'PR9-XLSX-40': true, 'PR9-XLSX-41': true };

export function Calculator({ standalone = false, initialScheme = 'FBO' }: { standalone?: boolean; initialScheme?: Scheme }) {
  const prefix = useId();
  const [input, setInput] = useState<CalculationInput>({ ...initialInput, scheme: initialScheme });
  const [selected, setSelected] = useState<Record<Scheme, Record<string, string>>>({ FBO: {}, FBS: {} });
  const scheme = input.scheme;
  const started = useRef(false);
  const received = useRef(false);
  const operations = selected[scheme];
  const current = { ...input, operations };
  const result = calculate(current, tariffs);
  const Heading = standalone ? 'h1' : 'h2';
  const field = (key: Exclude<keyof CalculationInput, 'scheme' | 'operations'>, label: string, integer = false) => (
    <Field key={key} id={`${prefix}-${key}`} label={label} value={input[key]} integer={integer} error={result.errors[key]}
      onChange={(value) => setInput((previous) => ({ ...previous, [key]: value }))} />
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
    <section className={s.section} data-calculator="" id="s08" onChangeCapture={() => {
      if (!started.current) { started.current = true; trackGoal('calc_start'); }
    }} onBlur={() => {
      if (started.current && !received.current && result.valid && (scheme === 'FBS' || result.lines.length)) {
        received.current = true; trackGoal('calc_result', { scheme: scheme === 'FBS' ? 'fbs' : 'fbo' });
      }
    }} aria-labelledby={`${prefix}-title`}>
      <div className={s.container}>
        <Heading className={s.title} id={`${prefix}-title`}>{t.title}</Heading>
        <p className={s.intro}>{t.intro}</p>
        <nav className={s.links} aria-label={t.navigation}>
          <Link href="/prices">{t.prices}</Link>
          <Link href="/warehouse-costs">{t.compare}</Link>
        </nav>
        <div className={s.grid}>
          <div className={s.entry}>
            <p className={s.hint}>{t.required}</p>
            <fieldset className={s.step}>
              <legend>{t.steps.scheme}</legend>
              <div className={s.schemes}>
                {(['FBO', 'FBS'] as const).map((value, index) => (
                  <Fragment key={value}>
                    {index === 1 && <label className={s.switchTrack} htmlFor={`${prefix}-scheme-${scheme === 'FBO' ? 'FBS' : 'FBO'}`} aria-hidden="true"><span /></label>}
                    <label className={s.scheme}>
                      <input className="ym-disable-keys" id={`${prefix}-scheme-${value}`} type="radio" name={`${prefix}-scheme`} value={value} checked={scheme === value}
                        onChange={() => { received.current=false; trackGoal('calc_step', {step_id:'scheme', scheme:value === 'FBS' ? 'fbs' : 'fbo'}); setInput((previous) => ({ ...previous, scheme: value })); }} />
                      <span>{t.schemes[value].name}</span>
                    </label>
                  </Fragment>
                ))}
              </div>
            </fieldset>
            <Errors errors={result.errors} prefix={prefix} />
            <fieldset className={s.step}>
              <legend>{t.steps.goods}</legend>
              <p className={s.hint}>{t.schemes[scheme].hint}</p>
              {scheme === 'FBO' ? (
                <div className={s.fields}>{field('quantity', t.fields.quantity, true)}{field('incoming', t.fields.incoming)}</div>
              ) : (
                <>
                  <div className={s.fields}>{field('quantity', t.fields.quantity, true)}{field('weekly', t.fields.weekly, true)}{field('stock', t.fields.stock, true)}{Number(input.stock) > 0 && field('days', t.fields.days, true)}</div>
                  <div className={s.dimensions}>{field('length', t.fields.length)}{field('width', t.fields.width)}{field('height', t.fields.height)}</div>
                  <p className={s.hint}>{t.storageHint}</p>
                </>
              )}
            </fieldset>
            {groups.length > 0 && (
              <fieldset className={s.step}>
                <legend>{t.steps.operations}</legend>
                <p className={s.hint}>{t.operationHint}</p>
                {groups.map((group) => {
                  const items = tariffs.operations.filter((operation) => operation.group === group && (scheme !== 'FBS' || !includedInFbs[operation.id]));
                  if (!items.length) return null;
                  const count = items.filter((operation) => Object.prototype.hasOwnProperty.call(operations, operation.id)).length;
                  return (
                    <details className={s.group} key={group}>
                      <summary>{group}{count > 0 && <span className={s.count}>{count}</span>}</summary>
                      {items.map((operation) => {
                        const checked = Object.prototype.hasOwnProperty.call(operations, operation.id);
                        const key = `op-${operation.id}`;
                        return (
                          <div key={operation.id} className={s.operation}>
                            <div className={s.operationName}>
                              <label>
                                <input className="ym-disable-keys" type="checkbox" checked={checked} onChange={(event) => updateOperation(operation.id, event.target.checked ? '1' : null)} />
                                <span>{operation.name}</span>
                              </label>
                              <Link href={`/prices#${operation.id.toLowerCase()}`}>{t.details}</Link>
                            </div>
                            {checked && <Field id={`${prefix}-${key}`} label={t.operationQuantity(operation.name, operation.unit)}
                              value={operations[operation.id] ?? ''} error={result.errors[key]} onChange={(value) => updateOperation(operation.id, value)} />}
                          </div>
                        );
                      })}
                    </details>
                  );
                })}
              </fieldset>
            )}
          </div>
          <aside className={s.receipt} aria-labelledby={`${prefix}-receipt`}>
            <h2 id={`${prefix}-receipt`}>{t.receipt}</h2>
            <div aria-live="polite" aria-atomic="true" className={`ym-hide-content ${s.summary}`}>
              {!result.valid ? <p>{t.fixErrors}</p> : (
                <>
                  <Row label={t.scheme} value={t.schemes[scheme].name} />
                  {result.metrics.map((metric) => <Row key={metric.label} {...metric} />)}
                  {result.lines.map((line) => (
                    <div className={s.line} key={line.id}>
                      <Row label={line.name} value={line.amount === null ? t.unknown : formatMoney(line.amount)} />
                      <small>{t.lineQuantity(formatNumber(line.quantity), line.unit)}</small>
                    </div>
                  ))}
                  {result.knownSubtotal !== null && result.total === null && <Row label={t.knownSubtotal} value={formatMoney(result.knownSubtotal)} />}
                  {result.perItem !== null && <Row label={t.perItem} value={formatMoney(result.perItem)} />}
                  <div className={s.total}>
                    <span>{scheme === 'FBS' ? t.weekTotal : t.total}</span>
                    <strong>{result.total === null ? t.individual : formatMoney(result.total)}</strong>
                  </div>
                  {result.notes.map((note) => <p className={s.hint} key={note}>{note}</p>)}
                </>
              )}
            </div>
            {result.valid && (result.lines.length > 0 || scheme === 'FBS') && (
              <LeadForm source="calculator" details={[
                scheme,
                ...result.metrics.map(m => m.label + ': ' + m.value),
                ...result.lines.map(l => l.name + ': ' + l.quantity + ' ' + l.unit + ' — ' + (l.amount === null ? t.unknown : formatMoney(l.amount))),
                'Итого: ' + (result.total === null ? t.individual : formatMoney(result.total)),
              ].join('\n')} />
            )}
            <Contacts />
            <div className={s.code} aria-hidden="true" />
          </aside>
        </div>
      </div>
    </section>
  );
}

export function WarehouseCalculator() {
  const prefix = useId();
  const [values, setValues] = useState<WarehouseInput>({ rent: '', payroll: '', equipment: '', materials: '', other: '', fulfillment: '', extra: '' });
  const result = compareCosts(values);
  const w = t.warehouse;
  const field = (key: keyof WarehouseInput) => (
    <Field key={key} id={`${prefix}-${key}`} label={w.fields[key]} required={key === 'fulfillment'} value={values[key]} error={result.errors[key]}
      onChange={(value) => setValues((previous) => ({ ...previous, [key]: value }))} />
  );
  return (
    <section className={s.section} data-calculator="" aria-labelledby={`${prefix}-title`}>
      <div className={s.container}>
        <h1 className={s.title} id={`${prefix}-title`}>{w.title}</h1>
        <p className={s.intro}>{w.intro}</p>
        <nav className={s.links} aria-label={t.navigation}>
          <Link href="/calculator">{w.back}</Link><Link href="/prices">{t.prices}</Link>
        </nav>
        <div className={s.grid}>
          <div className={s.entry}>
            <p className={s.hint}>{t.required}</p>
            <Errors errors={result.errors} prefix={prefix} />
            <fieldset className={s.step}>
              <legend>{w.own}</legend><p className={s.hint}>{w.ownHint}</p>
              <div className={s.fields}>{field('rent')}{field('payroll')}{field('equipment')}{field('materials')}{field('other')}</div>
            </fieldset>
            <fieldset className={s.step}>
              <legend>{w.outsource}</legend><p className={s.hint}>{w.outsourceHint}</p>
              <div className={s.fields}>{field('fulfillment')}{field('extra')}</div>
            </fieldset>
          </div>
          <aside className={s.receipt} aria-labelledby={`${prefix}-comparison`}>
            <h2 id={`${prefix}-comparison`}>{w.result}</h2>
            <div className={`ym-hide-content ${s.summary}`} aria-live="polite" aria-atomic="true">
              {result.own === null || result.outsource === null ? (
                <p>{Object.keys(result.errors).length ? t.fixErrors : w.prompt}</p>
              ) : (
                <>
                  {([[w.own, result.own], [w.outsource, result.outsource]] as const).map(([label, amount]) => (
                    <div key={label} className={s.chartRow}>
                      <Row label={label} value={formatMoney(amount)} />
                      <div className={s.track} aria-hidden="true"><div style={{ width: `${amount / Math.max(result.own ?? 0, result.outsource ?? 0) * 100}%` }} /></div>
                    </div>
                  ))}
                  <div className={s.total}>
                    {result.own === result.outsource ? <strong>{w.equal}</strong> : (
                      <><span>{result.own > result.outsource ? w.outsourceWins : w.ownWins}</span><strong>{formatMoney(Math.abs(result.own - result.outsource))}</strong></>
                    )}
                  </div>
                </>
              )}
            </div>
            <p className={s.hint}>{w.note}</p><Contacts />
          </aside>
        </div>
      </div>
    </section>
  );
}

export function S08() { return <Calculator />; }
export default S08;
