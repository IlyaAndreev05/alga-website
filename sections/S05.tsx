'use client';
import { words, tasks } from '@/config/content/S05';

import { site } from '@/config/site';

import styles from './S05.module.css';

export default function S05() {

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
          <a className="btn hot" href={site.phoneHref}>
              {site.call} · {site.contact}
            </a>
        </div>
      </div>
    </section>
  );
}
