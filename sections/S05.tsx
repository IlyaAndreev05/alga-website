'use client';

import styles from './S05.module.css';

const words = {
  lead: 'Вы пришли на маркетплейсы зарабатывать.',
  question: 'Когда вы успели стать начальником склада?',
  body: 'С утра ищете грузчика. Днём сверяете остатки. Вечером решаете, кто завтра выйдет на сортировку. А ещё сегодня платить за аренду.',
  title: 'Что поручить АЛГА?',
  discuss: 'Обсудить задачи склада',
  draft: 'Хочу обсудить, какие складские задачи можно передать АЛГА.',
};
const tasks = ['Разгрузку товара', 'Хранение', 'Сверку остатков', 'Сортировку'];

export default function S05() {
  function discuss() {
    window.dispatchEvent(new CustomEvent('alga:request', { detail: words.draft }));
  }

  return (
    <section id="s05" className={`section ${styles.dark}`} aria-labelledby="s05-title">
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.story}>
          <h2 id="s05-title">
            {words.lead} <span>{words.question}</span>
          </h2>
          <p>{words.body}</p>
        </div>
        <div className={styles.options}>
          <h3 id="s05-tasks">{words.title}</h3>
          <ul aria-labelledby="s05-tasks">
            {tasks.map((task) => (
              <li key={task}>{task}</li>
            ))}
          </ul>
          <button type="button" className="btn hot" onClick={discuss}>
            {words.discuss}
          </button>
        </div>
      </div>
    </section>
  );
}
