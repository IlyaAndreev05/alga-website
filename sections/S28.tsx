'use client';

import { useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import s from './S28.module.css';

const t = {
  title: 'Доверьте нам одну поставку. Дальше решите сами',
  copy: 'Выберите одну группу товаров и скажите, что будем проверять. Сверим результат вместе, прежде чем вы отправите следующую партию.',
  example: 'Пример партии · выберите артикулы',
  group: 'Футболки',
  articles: ['ФТ-S', 'ФТ-M', 'ФТ-L'],
  criteria: 'Как оценим результат',
  checks: [
    'Размер на бирке совпадает с заказом',
    'Штрихкод считывается с первого раза',
    'Пакет целый и плотно закрыт',
  ],
  quantity: 'Всего в пробной партии',
  units: 'шт.',
  button: 'Обсудить пробную партию',
  draft: 'Черновик пробной поставки',
  note: 'Это демонстрация. Заявка не отправлена. Условия акции обсудим отдельно.',
  edit: 'Изменить задание',
  close: 'Закрыть',
  error: 'Выберите хотя бы один артикул и один критерий проверки.',
  amountError: 'Укажите хотя бы по одной штуке на каждый выбранный артикул.',
};

function toggle(list: string[], item: string) {
  return list.includes(item) ? list.filter((value) => value !== item) : [...list, item];
}

export default function S28() {
  const draft = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState([t.articles[1]]);
  const [checks, setChecks] = useState(t.checks.slice(0, 2));
  const [amount, setAmount] = useState('10');
  const error =
    !items.length || !checks.length
      ? t.error
      : Number(amount) < items.length || !Number.isSafeInteger(Number(amount))
        ? t.amountError
        : '';

  return (
    <section id="s28" className={`section ${s.trial}`}>
      <div className={`wrap ${s.layout}`}>
        <div>
          <h2>{t.title}</h2>
          <p className={s.copy}>{t.copy}</p>
          <p className="kicker">{t.example}</p>
          <div className={s.goods} role="group" aria-label={t.group}>
            {t.articles.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={items.includes(item)}
                onClick={() => setItems((prev) => toggle(prev, item))}
              >
                <svg viewBox="0 0 160 134" aria-hidden="true">
                  <path d="M56 9Q80 16 104 9L129 17 155 50 131 68 119 55V124H41V55L29 68 5 50 31 17Z" />
                  <path
                    fill="none"
                    d="M56 9C60 39 100 39 104 9M63 11C67 29 93 29 97 11M41 55L36 24M119 55L124 24M41 117H119M10 44L33 62M150 44L127 62"
                  />
                  <path className={s.tick} d="M65 70L76 81 99 56" fill="none" strokeWidth="8" />
                </svg>
                <span>{item}</span>
              </button>
            ))}
          </div>
        </div>
        <form
          className={s.sheet}
          onSubmit={(event) => {
            event.preventDefault();
            if (!error) draft.current?.showModal();
          }}
        >
          <label className={s.volume}>
            {t.quantity}
            <input
              type="number"
              min={items.length || 1}
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            {t.units}
          </label>
          <h3>{t.criteria}</h3>
          {t.checks.map((check) => (
            <label key={check} className={s.check}>
              <input
                type="checkbox"
                checked={checks.includes(check)}
                onChange={() => setChecks((prev) => toggle(prev, check))}
              />
              {check}
            </label>
          ))}
          {error && (
            <p className="small" role="alert">
              {error}
            </p>
          )}
          <button className="btn" disabled={!!error}>
            {t.button}
          </button>
        </form>
      </div>
      <dialog ref={draft} aria-labelledby="trial-title">
        <form method="dialog">
          <button aria-label={t.close}>
            <X />
          </button>
          <h3 id="trial-title">{t.draft}</h3>
          <strong>
            {t.group} {items.join(', ')} · {amount} {t.units}
          </strong>
          <div>
            {checks.map((check) => (
              <p className={s.result} key={check}>
                <Check aria-hidden size={20} />
                {check}
              </p>
            ))}
          </div>
          <p className="small">{t.note}</p>
          <button className="btn">{t.edit}</button>
        </form>
      </dialog>
    </section>
  );
}
