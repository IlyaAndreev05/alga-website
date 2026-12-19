'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, ReceiptText } from 'lucide-react';
import s from './S08.module.css';

const t = {
  title: 'Сколько будет стоить ваша поставка?',
  intro: 'Опишите товар своими словами или заполните поля.',
  mode: 'Способ ввода',
  ai: 'AI',
  regular: 'Обычный',
  demo: 'Демо без подключения к AI. Ищем количество и работы по ключевым словам.',
  description: 'Что нужно сделать с товаром?',
  example: 'Упаковать 300 футболок для Ozon и наклеить этикетки',
  use: 'Подставить пример',
  parse: 'Разобрать описание',
  update: 'Обновить параметры',
  empty: 'Опишите партию или подставьте пример.',
  check: 'Проверьте параметры перед расчётом.',
  count: 'Сколько штук в партии?',
  countTip: 'Введите целое число от 1 до 999 999.',
  services: 'Какие работы нужны?',
  missing: 'Выберите хотя бы одну работу.',
  calc: 'Рассчитать стоимость',
  request: 'Получить предложение',
  summary: 'Смета',
  disclaimer: 'Пример, не тариф',
  initial: 'Здесь появится стоимость работ за штуку и за всю партию.',
  ready: 'Проверьте состав работ и нажмите «Рассчитать стоимость».',
  other: 'Хранение и доставка',
  unknown: 'уточнить',
  unit: 'За штуку',
  total: 'За партию',
  partial: 'За работы с ценой',
  hint: 'В сумму входят только работы с указанной ценой.',
  items: 'шт.',
  rub: '₽',
  times: '×',
};
const jobs = [
  { title: 'Упаковка', price: 20, pattern: /упак|пакет|плёнк|пленк/i },
  { title: 'Маркировка', price: 15, pattern: /маркир|этикет|стикер|штрих/i },
  { title: 'Проверка', price: 10, pattern: /провер|осмотр|брак/i },
  { title: 'Сборка коробов', price: null, pattern: /короб/i },
  { title: 'Отгрузка', price: null, pattern: /отгруз/i },
];
const money = (n: number) => n.toLocaleString('ru-RU') + ' ' + t.rub;
function parse(input: string) {
  const match =
    input.match(
      /(?:^|\s)(\d{1,3}(?:[   ]\d{3})+|\d+)(?![\d.,]\d)(?=\s*(?:шт|единиц|ед\.|товар|предмет|издели))/i,
    ) ?? input.match(/(?:^|\s)(\d{1,3}(?:[   ]\d{3})+|\d+)(?=\s|$|[.,](?!\d))/);
  return {
    qty: match?.[1].replace(/\s/g, '') ?? '',
    selected: jobs.filter((j) => j.pattern.test(input)).map((j) => j.title),
  };
}

export default function S08() {
  return <Calculator />;
}

export function Calculator({ task = '', standalone = false }: { task?: string; standalone?: boolean }) {
  const Heading = standalone ? 'h1' : 'h2';
  const [ai, setAI] = useState(true);
  const [draft, setDraft] = useState(task);
  const [source, setSource] = useState(task);
  const [data, setData] = useState(() => parse(task));
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('alga:batch', { detail: data }));
  }, [data]);
  const [error, setError] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [done, setDone] = useState(false);
  const expanded = !!source || !ai || !!data.qty || !!data.selected.length || attempted;
  const count = Number(data.qty);
  const valid = /^\d{1,6}$/.test(data.qty) && count > 0;
  const lines = jobs.filter((j) => data.selected.includes(j.title));
  const unit = lines.reduce((n, j) => (j.price === null ? n : n + j.price), 0);
  const incomplete = lines.some((j) => j.price === null);
  const question = !valid ? (data.qty ? t.countTip : t.count) : !lines.length ? t.services : '';
  function edit(value: string) {
    setDraft(value);
    setError(false);
    setDone(false);
  }
  function analyze() {
    if (!draft.trim()) return setError(true);
    setData(parse(draft));
    setSource(draft);
    setDone(false);
    setAttempted(false);
  }
  function calculate() {
    setAttempted(true);
    if (!question) setDone(true);
    else document.getElementById(valid ? 's08-job-0' : 's08-qty')?.focus();
  }
  function request() {
    const detail = [
      source,
      count + ' ' + t.items,
      ...data.selected,
      t.disclaimer,
      unit ? money(unit * count) : t.unknown,
    ]
      .filter(Boolean)
      .join(' · ');
    window.dispatchEvent(new CustomEvent('alga:request', { detail }));
  }
  return (
    <section id="s08" className={`section ${s.section}`} aria-labelledby="s08-title">
      <div className="wrap">
        <Heading id="s08-title" className={s.title}>
          {t.title}
        </Heading>
        <p className={`lead ${s.intro}`}>{t.intro}</p>
        <div className={s.grid}>
          <div className={s.entry}>
            <div className={s.modes} role="group" aria-label={t.mode}>
              {[true, false].map((mode) => (
                <button key={String(mode)} aria-pressed={ai === mode} onClick={() => setAI(mode)}>
                  {mode ? t.ai : t.regular}
                </button>
              ))}
            </div>
            {ai && (
              <>
                <label htmlFor="s08-description">{t.description}</label>
                <textarea
                  id="s08-description"
                  rows={expanded ? 2 : 3}
                  maxLength={500}
                  placeholder={t.example}
                  value={draft}
                  onChange={(e) => edit(e.target.value)}
                  aria-invalid={error}
                />
                <p className={`small ${s.note}`}>{t.demo}</p>
                {error && <p role="alert">{t.empty}</p>}
                {(!source || draft !== source) && (
                  <div className={s.actions}>
                    <button className="btn" onClick={analyze}>
                      {source ? t.update : t.parse}
                      <ArrowRight size={20} aria-hidden />
                    </button>
                    {!source && (
                      <button className={s.example} onClick={() => edit(t.example)}>
                        {t.use}
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
            {expanded && (!ai || source === draft) && (
              <div className={s.fields}>
                {ai && <p role="status">{t.check}</p>}
                <label htmlFor="s08-qty">{t.count}</label>
                <input
                  id="s08-qty"
                  inputMode="numeric"
                  value={data.qty}
                  aria-invalid={!valid && (attempted || !!data.qty)}
                  onChange={(e) => {
                    setData({ ...data, qty: e.target.value.trim() });
                    setDone(false);
                  }}
                />
                {!valid && (attempted || !!data.qty) && (
                  <p role="alert" className="small">
                    {t.countTip}
                  </p>
                )}
                <fieldset>
                  <legend>{t.services}</legend>
                  <div className={s.jobs}>
                    {jobs.map(({ title }, i) => (
                      <label key={title}>
                        <input
                          type="checkbox"
                          id={`s08-job-${i}`}
                          checked={data.selected.includes(title)}
                          onChange={(e) => {
                            setData({
                              ...data,
                              selected: e.target.checked
                                ? [...data.selected, title]
                                : data.selected.filter((x) => x !== title),
                            });
                            setDone(false);
                          }}
                        />
                        {title}
                      </label>
                    ))}
                  </div>
                </fieldset>
                {attempted && !lines.length && <p role="alert">{t.missing}</p>}
                <button className="btn" onClick={calculate}>
                  {t.calc}
                  <ArrowRight size={20} aria-hidden />
                </button>
              </div>
            )}
          </div>
          <aside className={s.receipt} aria-live="polite">
            <div className={s.row}>
              <h3>{t.summary}</h3>
              <ReceiptText size={32} aria-hidden />
            </div>
            <strong className={s.stamp}>{t.disclaimer}</strong>
            {done ? (
              <div className={s.print} key={data.qty + data.selected.join()}>
                {lines.map((j) => (
                  <div className={s.row} key={j.title}>
                    <span>
                      {j.title}
                      {j.price && (
                        <small>
                          {count} {t.times} {money(j.price)}
                        </small>
                      )}
                    </span>
                    <strong>{j.price ? money(j.price * count) : t.unknown}</strong>
                  </div>
                ))}
                <div className={s.row}>
                  <span>{t.other}</span>
                  <span>{t.unknown}</span>
                </div>
                {unit > 0 && (
                  <>
                    <div className={s.row}>
                      <strong>{t.unit}</strong>
                      <strong>{money(unit)}</strong>
                    </div>
                    <p>{incomplete ? t.partial : t.total}</p>
                    <strong className={s.sum}>{money(unit * count)}</strong>
                    <p className="small">{t.hint}</p>
                  </>
                )}
                <button className="btn hot" onClick={request}>
                  {t.request}
                </button>
              </div>
            ) : (
              <p>{ai && (!source || draft !== source) ? t.initial : question || t.ready}</p>
            )}
            <div aria-hidden className={s.code} />
          </aside>
        </div>
      </div>
    </section>
  );
}
