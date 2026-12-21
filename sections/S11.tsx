'use client';
import { copy, issues } from '@/config/content/S11';

import { site } from '@/config/site';

import { useState } from 'react';
import { Check } from 'lucide-react';
import styles from './S11.module.css';

export default function S11() {
  const [selected, setSelected] = useState([0]);
  const tasks = issues.filter((_, index) => selected.includes(index)).map(([, task]) => task);

  return (
    <section id="s11" className="section" aria-labelledby="s11-title">
      <div className={`wrap ${styles.layout}`}>
        <div>
          <h2 id="s11-title">{copy.title}</h2>
          <p className={styles.intro}>{copy.intro}</p>
          <div className={styles.options} role="group" aria-label={copy.label}>
            {issues.map(([label], index) => (
              <button
                key={label}
                type="button"
                aria-pressed={selected.includes(index)}
                onClick={() =>
                  setSelected((current) =>
                    current.includes(index) ? current.filter((id) => id !== index) : [...current, index],
                  )
                }
              >
                <Check size={18} strokeWidth={3} aria-hidden />
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.sheet}>
          <h3>{copy.plan}</h3>
          <div aria-live="polite" aria-atomic="true" className={styles.tasks}>
            {tasks.length ? (
              tasks.map((task) => (
                <p key={task}>
                  <Check aria-hidden size={24} strokeWidth={3} />
                  {task}
                </p>
              ))
            ) : (
              <p>{copy.label}</p>
            )}
          </div>
          <a className="btn" href={site.phoneHref}>
              {site.call} · {site.contact}
            </a>
        </div>
      </div>
    </section>
  );
}
