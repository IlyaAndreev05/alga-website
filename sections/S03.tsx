'use client';

import Link from 'next/link';
import { ArrowRight, ArrowLeft, Check, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import styles from './S03.module.css';

const copy = {
  title: 'Вам остаётся заниматься продажами',
  intro: 'Кто проверит поставку, наклеит этикетки и соберёт короба? Отметьте, что поручить нашей команде.',
  seller: 'У вас',
  team: 'У АЛГА',
  keep: 'Продажи',
  empty: 'Нажмите плюс рядом с задачей, чтобы передать её нам.',
  add: 'Передать АЛГА',
  remove: 'Вернуть себе',
  action: 'Выбрать задачи для передачи',
};
const tasks = ['Проверка поставки', 'Упаковка', 'Маркировка', 'Сборка коробов', 'Отгрузка'];
const initial = ['Маркировка', 'Сборка коробов'];

export default function S03() {
  const focusId = useRef('');
  const [moved, setMoved] = useState('');
  const [picked, setPicked] = useState(initial);
  const selected = tasks.filter((task) => picked.includes(task));
  const content = (
    <>
      {copy.action}
      <ArrowRight size={20} aria-hidden />
    </>
  );

  return (
    <section id="s03" className={`section ${styles.section}`} aria-labelledby="s03-title">
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.intro}>
          <h2 id="s03-title">{copy.title}</h2>
          <p className="lead">{copy.intro}</p>
        </div>
        <div className={styles.board}>
          {[false, true].map((team) => (
            <div key={String(team)} className={team ? styles.team : styles.seller}>
              <h3>{team ? copy.team : copy.seller}</h3>
              {!team && (
                <div className={styles.keep}>
                  <Check size={18} aria-hidden />
                  {copy.keep}
                </div>
              )}
              {team && !selected.length && <p className="small">{copy.empty}</p>}
              {tasks.map((task, index) => {
                if (team !== selected.includes(task)) return null;
                const Icon = team ? ArrowLeft : Plus;
                return (
                  <button
                    key={task}
                    type="button"
                    className={styles.row}
                    data-moved={moved === task}
                    aria-label={`${team ? copy.remove : copy.add} — ${task}`}
                    ref={(node) => {
                      if (node && node.id === focusId.current) {
                        node.focus({ preventScroll: true });
                        focusId.current = '';
                      }
                    }}
                    id={`s03-task-${index}`}
                    onClick={(event) => {
                      if (!event.detail) focusId.current = event.currentTarget.id;
                      setMoved(task);
                      setPicked(team ? selected.filter((item) => item !== task) : [...selected, task]);
                    }}
                  >
                    <Icon aria-hidden size={18} />
                    {task}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className={styles.cta}>
          {selected.length ? (
            <Link className="btn" href={{ pathname: '/calculator', query: { task: selected.join(', ') } }}>
              {content}
            </Link>
          ) : (
            <button type="button" className="btn" disabled>
              {content}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
