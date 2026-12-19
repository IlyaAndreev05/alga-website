'use client';

import { ArrowUpRight, FileText } from 'lucide-react';
import s from './S25.module.css';

const content = {
  code: 'А / 25',
  category: 'Договор',
  title: 'Заключим договор за 60 минут',
  intro: 'Сначала согласуем тариф и объём работ. Час отсчитываем с момента, когда получим ваши реквизиты.',
  primary: 'Заключить договор',
  secondary: 'Запросить проект',
  sign: 'Хочу заключить договор с АЛГА за 60 минут. Давайте согласуем тариф и объём работ. Какие реквизиты вам нужны?',
  review: 'Хочу посмотреть проект договора АЛГА до подписания. Пришлите, пожалуйста, договор с приложением о тарифах и условиями ответственности за товар.',
};

function request(detail: string) {
  window.dispatchEvent(new CustomEvent('alga:request', { detail }));
}

export default function S25() {
  return (
    <section id="s25" className={s.section} aria-labelledby="contract-title">
      <article className={s.stack}>
        <div className={s.sheet}>
          <div className={s.header}>
            <span>{content.code}</span>
            <span aria-hidden>·</span>
            <span>{content.category}</span>
            <span className={s.barcode} aria-hidden />
          </div>
          <h2 id="contract-title">{content.title}</h2>
          <p>{content.intro}</p>
          <div className={s.actions}>
            <button type="button" className="btn hot" onClick={() => request(content.sign)}>
              {content.primary}<ArrowUpRight size={19} aria-hidden />
            </button>
            <button type="button" className={s.link} onClick={() => request(content.review)}>
              <FileText size={18} aria-hidden />{content.secondary}
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}
