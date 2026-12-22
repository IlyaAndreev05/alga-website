import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import styles from './S03.module.css';

const copy = {
  title: 'Вам остаётся заниматься продажами',
  intro: 'Вы решаете, что продавать и как растить выручку. Мы берём на себя всё, что происходит с товаром на складе.',
  seller: 'У вас',
  team: 'У АЛГА',
  keep: 'Продажи',
  handoff: 'Склад',
  action: 'Рассчитать стоимость',
};
const tasks = ['Проверка поставки', 'Хранение', 'Упаковка', 'Маркировка', 'Сборка коробов', 'Отгрузка'];

export default function S03() {
  return (
    <section id="s03" className={`section ${styles.section}`} aria-labelledby="s03-title">
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.intro}>
          <h2 id="s03-title">{copy.title}</h2>
          <p className="lead">{copy.intro}</p>
        </div>
        <div className={styles.board}>
          <div className={styles.seller}>
            <h3>{copy.seller}</h3>
            <strong>{copy.keep}</strong>
            <ul aria-hidden="true">
              {tasks.map(task => <li key={task}><s>{task}</s></li>)}
            </ul>
          </div>
          <div className={styles.team}>
            <h3>{copy.team}</h3>
            <strong>{copy.handoff}</strong>
            <ul>
              {tasks.map(task => (
                <li key={task}>
                  <Check size={18} strokeWidth={3} aria-hidden />
                  {task}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={styles.cta}>
          <Link className="btn" href="/calculator">
            {copy.action}
            <ArrowRight size={20} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
