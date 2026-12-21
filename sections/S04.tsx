'use client';
import { offer, tag } from '@/config/content/S04';

import { site } from '@/config/site';

import { ArrowUpRight, Scissors } from 'lucide-react';
import styles from './S04.module.css';

export default function S04() {
  return (
    <section id="s04" className="section" aria-labelledby="trial-heading">
      <div className="wrap">
        <div className={styles.ticket}>
          <div className={styles.main}>
            <h2 id="trial-heading">{offer.title}</h2>
            {offer.reason && (
              <p className={styles.reason}>
                <strong>{offer.why}</strong> {offer.reason}
              </p>
            )}
          </div>
          <div className={styles.stub}>
            <Scissors className={styles.cut} size={30} aria-hidden />
            <div className={styles.label} aria-hidden>
              <span className={styles.bars} />
              <span className="kicker">{tag}</span>
            </div>
            <a className="btn" href={site.phoneHref}>
              {site.call} · {site.contact}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
