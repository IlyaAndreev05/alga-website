'use client';

import { useRef } from 'react';
import { ArrowUpRight, Plus, Scissors } from 'lucide-react';
import styles from './S04.module.css';

const promo = process.env.NEXT_PUBLIC_TRIAL !== 'off';
const offer = promo
  ? {
      title: 'Первая поставка по себестоимости',
      note: 'Предложение для новых клиентов на согласовании.',
      button: 'Попробовать по себестоимости',
      context: 'Первая поставка по себестоимости · Условия на согласовании',
    }
  : {
      title: 'Пробная партия',
      note: 'Начните с одной партии. Обсудим товар, объём и стоимость работ.',
      button: 'Обсудить пробную партию',
      context: 'Пробная партия',
    };
const project = {
  label: 'Проект условий',
  text: 'Обсуждаем, какие работы включить и как считать их себестоимость. Предварительный лимит — 50 000 ₽. Пока не определили, к какой сумме его применять и как оплачивать превышение.',
};
const tag = 'АЛГА / 01';

export default function S04() {
  const details = useRef<HTMLDetailsElement>(null);
  function openDraft() {
    if (details.current) details.current.open = true;
    window.dispatchEvent(new CustomEvent('alga:request', { detail: offer.context }));
  }
  return (
    <section id="s04" className="section" aria-labelledby="trial-heading">
      <div className="wrap">
        <div className={styles.ticket}>
          <div className={styles.main}>
            <h2 id="trial-heading">{offer.title}</h2>
            <p>{offer.note}</p>
            {promo && (
              <details ref={details} className={styles.terms}>
                <summary>
                  <Plus size={20} aria-hidden />
                  {project.label}
                </summary>
                <p>{project.text}</p>
              </details>
            )}
          </div>
          <div className={styles.stub}>
            <Scissors className={styles.cut} size={30} aria-hidden />
            <div className={styles.label} aria-hidden>
              <span className={styles.bars} />
              <span className="kicker">{tag}</span>
            </div>
            <button type="button" className="btn" onClick={openDraft}>
              {offer.button}
              <ArrowUpRight size={20} aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
