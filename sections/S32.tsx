'use client';

import { useEffect, useState } from 'react';
import { Truck } from 'lucide-react';
import s from './S32.module.css';

const trial = process.env.NEXT_PUBLIC_TRIAL !== 'off';
const t = {
  title: 'Ну что, Алга?',
  intro: 'Давайте начнём с одной поставки.',
  offer: 'Обсуждаем акцию для новых клиентов. Первую поставку хотим подготовить по себестоимости.',
  regular: 'Подберём упаковку и рассчитаем стоимость работ для пробной партии.',
  terms:
    'Проект акции для новых клиентов. Для подготовки первой поставки по себестоимости обсуждаем лимит 50 000 ₽. Пока не определили, к чему он относится, какие работы входят, как считать себестоимость и оплачивать превышение.',
  standardTerms: 'Пробная партия. Согласуем работы, сроки и стоимость до приёмки товара.',
  label: 'Первая поставка',
  jobs: 'Работы',
  quantity: 'Количество',
  unit: 'шт.',
  empty: 'Уточним вместе',
  edit: 'Изменить в калькуляторе',
  choose: 'Выбрать работы и объём',
  button: 'Поехали!',
};

type Batch = { qty: string; selected: string[] };

export default function S32() {
  const [batch, setBatch] = useState<Batch>({ qty: '', selected: [] });
  useEffect(() => {
    const update = (event: Event) => setBatch((event as CustomEvent<Batch>).detail);
    window.addEventListener('alga:batch', update);
    return () => window.removeEventListener('alga:batch', update);
  }, []);

  const valid = /^\d{1,6}$/.test(batch.qty) && Number(batch.qty) > 0;
  const quantity = valid ? Number(batch.qty).toLocaleString('ru-RU') + ' ' + t.unit : '';
  const jobs = batch.selected.join(', ');

  function request() {
    const detail = [quantity, jobs, trial ? t.terms : t.standardTerms].filter(Boolean).join(' · ');
    window.dispatchEvent(new CustomEvent('alga:request', { detail }));
  }

  return (
    <section id="s32" className={`section ${s.final}`} aria-labelledby="s32-title">
      <div className={`wrap ${s.layout}`}>
        <div>
          <h2 className="display" id="s32-title">
            {t.title}
          </h2>
          <p className="lead">{t.intro}</p>
          <p>{trial ? t.offer : t.regular}</p>
        </div>
        <div className={s.label}>
          <div className={s.head}>
            <strong className="kicker">{t.label}</strong>
            <span className={s.code} aria-hidden />
          </div>
          <dl>
            <dt>{t.jobs}</dt>
            <dd>{jobs || t.empty}</dd>
            <dt>{t.quantity}</dt>
            <dd>{quantity || t.empty}</dd>
          </dl>
          <a className="small" href="#s08">
            {jobs || quantity ? t.edit : t.choose}
          </a>
          <button type="button" className="btn" aria-haspopup="dialog" onClick={request}>
            {t.button}
            <Truck aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
