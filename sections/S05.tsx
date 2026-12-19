'use client';

import { ChevronDown, Square } from 'lucide-react';
import { useState } from 'react';
import styles from './S05.module.css';

const words = {
  lead: 'Вы пришли на маркетплейсы зарабатывать.',
  question: 'Когда вы успели стать начальником склада?',
  body: 'С утра ищете грузчика. Днём сверяете остатки. Вечером решаете, кто завтра выйдет на сортировку. А ещё сегодня платить за аренду.',
  plan: 'План на сегодня',
  goal: 'Заняться продажами',
  rent: 'Аренда склада',
  due: 'Оплатить сегодня',
  request: 'Машина у ворот. Кто разгрузит?',
  action: 'Посмотреть, какие задачи можно передать',
  collapse: 'Свернуть список',
  title: 'Что поручить АЛГА?',
  discuss: 'Обсудить выбранные задачи',
  draft: 'Хочу передать на склад',
};
const tasks = ['Разгрузку товара', 'Хранение', 'Сверку остатков', 'Сортировку'];

export default function S05() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  function discuss() {
    const detail = words.draft + ' ' + selected.join(', ').toLowerCase() + '.';
    window.dispatchEvent(new CustomEvent('alga:request', { detail }));
  }

  return (
    <section id="s05" className={`section ${styles.dark}`} aria-labelledby="s05-title">
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.story}>
          <h2 id="s05-title">
            {words.lead} <span>{words.question}</span>
          </h2>
          <p>{words.body}</p>
          <button
            type="button"
            className={`btn light ${styles.toggle}`}
            aria-expanded={open}
            aria-controls="s05-options"
            onClick={() => setOpen(!open)}
          >
            {open ? words.collapse : words.action}
            <ChevronDown size={20} aria-hidden />
          </button>
        </div>
        {!open && (
          <div className={styles.scene} aria-hidden>
            <div className={styles.plan}>
              <div className="kicker">{words.plan}</div>
              <strong>
                <Square size={22} />
                {words.goal}
              </strong>
            </div>
            <div className={styles.bill}>
              <strong>{words.rent}</strong>
              <span className="small">{words.due}</span>
            </div>
            <strong className={styles.note}>{words.request}</strong>
          </div>
        )}
        <div
          id="s05-options"
          hidden={!open}
          className={styles.options}
          role="group"
          aria-labelledby="s05-tasks"
        >
          <h3 id="s05-tasks">{words.title}</h3>
          {tasks.map((task) => (
            <label key={task}>
              <input
                type="checkbox"
                checked={selected.includes(task)}
                onChange={(event) => {
                  setSelected(
                    event.target.checked ? [...selected, task] : selected.filter((item) => item !== task),
                  );
                }}
              />
              {task}
            </label>
          ))}
          <button type="button" className="btn hot" disabled={!selected.length} onClick={discuss}>
            {words.discuss}
          </button>
        </div>
      </div>
    </section>
  );
}
