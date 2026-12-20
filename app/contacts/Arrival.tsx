'use client';

import { useState } from 'react';
import { Car, Map, Truck } from 'lucide-react';
import styles from './arrival.module.css';

import { site } from '@/config/site';
import { arrival as copy, vehicles } from '@/config/content';

export default function Arrival() {
  const [vehicle, select] = useState(0);
  return (
    <>
      <section className="section">
        <div className={`wrap ${styles.grid}`}>
          <div className={styles.intro}>
            <div className="kicker">{copy.label}</div>
            <h1>{copy.title}</h1>
            <p>{site.address}<br/>{site.hours}</p>
            <p>{copy.intro}</p>
            <a className="btn hot" href={site.phoneHref}>{site.contact} · {site.phone}</a>
            <a href={site.emailHref}>{site.email}</a>
          </div>
          <figure>
            <div className={styles.map}>
              <span className="small">{copy.preview}</span>
              <a className="btn light" href={site.yandex}><Map size={19}/>{copy.maps[0]}</a>
              <a className="btn light" href={site.gis}>{copy.maps[1]}</a>
            </div>
          </figure>
        </div>
      </section>
      <section className={`section ${styles.driver}`}>
        <div className={`wrap ${styles.grid}`}>
          <div className={styles.intro}>
            <h2>{copy.driver}</h2>
            <div role="group" aria-label={copy.vehicle} className={styles.options}>
              {vehicles.map(({ title }, i) => (
                <button key={title} aria-pressed={i === vehicle} onClick={() => select(i)}>
                  {i ? <Truck size={20} aria-hidden /> : <Car size={20} aria-hidden />}
                  {title}
                </button>
              ))}
            </div>
          </div>
          <ol className={styles.steps} aria-live="polite">
            {vehicles[vehicle].questions.map((question, i) => (
              <li key={question}>
                <strong className="kicker">{copy.steps[i]}</strong>
                <p>{question}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
