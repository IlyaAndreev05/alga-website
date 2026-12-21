'use client';

import { useState } from 'react';
import { ArrowUpRight, Car, Mail, Phone, Truck } from 'lucide-react';
import { site } from '@/config/site';
import { arrival as copy, navigation } from '@/config/navigation';
import styles from './arrival.module.css';

const icons = [Car, Truck] as const;

export default function Arrival() {
  const [vehicle, select] = useState(0);
  const selected = copy.vehicles[vehicle] ?? copy.vehicles[0];
  return (
    <>
      <section className="section">
        <div className={`wrap ${styles.grid}`}>
          <div className={styles.intro}>
            <div className="kicker">{copy.label}</div>
            <h1>{copy.title}</h1>
            <p>{copy.intro}</p>
            <div className={styles.contacts}>
              <p>{copy.contact} <strong>{site.contact}</strong></p>
              <p className="small">{site.hours} {navigation.cityTime}</p>
              <a className="btn hot" href={site.phoneHref}>
                <Phone aria-hidden size={20} />
                {site.phone}
              </a>
              <a className={styles.email} href={`mailto:${site.email}`}>
                <Mail aria-hidden size={20} />
                {site.email}
              </a>
            </div>
          </div>
          <figure>
            <div className={styles.map}>
              <span className="small">{copy.preview}</span>
            </div>
            <figcaption className={styles.caption}>
              <strong className="kicker">{copy.address}</strong>
              <p>{site.address}</p>
              <nav className={styles.links} aria-label={copy.maps}>
                <a className="btn light" href={site.maps} rel="noreferrer">
                  {copy.yandex} <ArrowUpRight aria-hidden size={18} />
                </a>
                <a className="btn light" href={site.twoGis} rel="noreferrer">
                  {copy.twoGis} <ArrowUpRight aria-hidden size={18} />
                </a>
              </nav>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className={`section ${styles.driver}`}>
        <div className={`wrap ${styles.grid}`}>
          <div className={styles.intro}>
            <h2>{copy.driver}</h2>
            <div role="group" aria-label={copy.vehicle} className={styles.options}>
              {copy.vehicles.map(({ title }, i) => {
                const Icon = icons[i] ?? Truck;
                return (
                  <button type="button" key={title} aria-pressed={i === vehicle} onClick={() => select(i)}>
                    <Icon size={20} aria-hidden />
                    {title}
                  </button>
                );
              })}
            </div>
          </div>
          <ol className={styles.steps} aria-live="polite" aria-atomic="true">
            {selected.questions.map((question, i) => (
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
