'use client';

import { ArrowRight, ArrowUpRight, PackageCheck, ReceiptText } from 'lucide-react';
import styles from './S12.module.css';

const copy = {
  title: 'Переходите в АЛГА с тарифом другого фулфилмента',
  body: 'Пришлите смету и объём отгрузок за месяц. Проверим, сможем ли сохранить вашу ставку на те же работы. Цену согласуем до переезда.',
  action: 'Перейти в АЛГА',
  request: 'Хочу перейти в АЛГА с тарифом другого фулфилмента. Готов прислать смету и объём отгрузок за месяц. Сверим условия до переезда?',
  label: 'Маршрут поставки',
  from: 'Ваш склад',
  to: 'АЛГА',
  note: 'Сначала согласуем тариф. Потом везём товар.',
};

export default function S12() {
  return (
    <section className={`section ${styles.section}`} id="s12">
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.intro}>
          <h2>{copy.title}</h2>
          <p>{copy.body}</p>
        </div>
        <div className={styles.ticket} aria-hidden="true">
          <div className={styles.top}>
            {copy.label}
            <span className={styles.barcode} />
          </div>
          <div className={styles.route}>
            <span><ReceiptText />{copy.from}</span>
            <ArrowRight />
            <span><PackageCheck />{copy.to}</span>
          </div>
          <p>{copy.note}</p>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => window.dispatchEvent(new CustomEvent('alga:request', { detail: copy.request }))}
        >
          {copy.action}<ArrowUpRight aria-hidden size={20} />
        </button>
      </div>
    </section>
  );
}
