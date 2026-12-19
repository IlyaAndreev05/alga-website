'use client';

import { ArrowUpRight, Scissors } from 'lucide-react';
import styles from './S04.module.css';

const promo = process.env.NEXT_PUBLIC_TRIAL !== 'off';
const offer = promo
  ? {
      title: 'Первая поставка по себестоимости',
      button: 'Попробовать по себестоимости',
      context: 'Первая поставка по себестоимости · Запрос условий',
    }
  : {
      title: 'Пробная партия',
      button: 'Обсудить пробную партию',
      context: 'Пробная партия',
    };
const tag = 'АЛГА / 01';

export default function S04() {
  function openDraft() {
    window.dispatchEvent(new CustomEvent('alga:request', { detail: offer.context }));
  }
  return (
    <section id="s04" className="section" aria-labelledby="trial-heading">
      <div className="wrap">
        <div className={styles.ticket}>
          <div className={styles.main}>
            <h2 id="trial-heading">{offer.title}</h2>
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
