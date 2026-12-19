'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from './S30.module.css';

const title = 'Возможно, вы хотели спросить';
const ask = 'Задать свой вопрос';
const general = 'Вопрос о поставке';
const topics = [
  [
    'Можно ли привезти товар прямо от поставщика?',
    'Сначала согласуйте со складом дату и время приёмки. Пришлите список артикулов, количество товара и число коробок. После подтверждения передайте поставщику адрес и схему въезда.',
  ],
  [
    'Что делать, если количество не сойдётся?',
    'Сравните опись поставщика с результатом приёмки по каждому артикулу. Если есть расхождение, запросите акт и фотографии для сверки с поставщиком.',
  ],
  [
    'Какую партию можно привезти на пробу?',
    'Укажите, сколько у вас артикулов и штук каждого товара. Уточним, какой объём сможем принять и сколько будет стоить обработка пробной партии.',
  ],
  [
    'Успеете к моей дате отгрузки?',
    'Сообщите, когда товар приедет к нам и на какое время назначена отгрузка. Чтобы подтвердить срок, нужно сверить объём работ с загрузкой склада.',
  ],
  [
    'За что может понадобиться доплата?',
    'Проверьте, входят ли в смету упаковочные материалы, повторная маркировка и хранение. Если при приёмке понадобится заменить повреждённую упаковку, уточните стоимость материалов и работы отдельно.',
  ],
];

export default function S30() {
  const [active, setActive] = useState<number | null>(null);
  function request() {
    const detail = active === null ? general : topics[active][0];
    window.dispatchEvent(new CustomEvent('alga:request', { detail }));
  }
  return (
    <section id="s30" className="section" aria-labelledby="faq-title">
      <div className={`wrap ${styles.layout}`}>
        <h2 id="faq-title">{title}</h2>
        <div className={styles.pallet}>
          {topics.map(([question, answer], i) => {
            const open = active === i;
            return (
              <div key={question} className={styles.board}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`faq-${i}`}
                    onClick={() => setActive(open ? null : i)}
                  >
                    {question}
                    <ChevronDown aria-hidden="true" />
                  </button>
                </h3>
                <div id={`faq-${i}`} className={styles.answer} aria-hidden={!open}>
                  <div>
                    <p>{answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <button type="button" className="btn" onClick={request}>
          {ask}
        </button>
      </div>
    </section>
  );
}
