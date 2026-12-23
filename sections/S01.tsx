'use client';

import { publicPath } from '@/lib/paths';
import styles from './S01.module.css';

import { site } from '@/config/site';
import S01Contact from './S01Contact';

export default function S01() {
  return (
    <section id="s01" className={`section ${styles.hero} ${styles.main}`}>
      <div data-frame="" className={styles.frame}>
        <div data-intro="" className={`wrap ${styles.intro}`}>
          <h1>{site.offer.map(line => <span key={line}>{line} </span>)}</h1>
          <p className={styles.offerCaption}>{site.offerCaption}</p>
        </div>
        <div data-stage="" className={styles.stage}>
          <picture>
            <source media="(max-width: 1024px)" srcSet={publicPath('/images/carry.webp')} />
            <img
              src={publicPath('/images/packing.webp')}
              className={styles.base}
              alt="Сотрудник склада рядом с коробкой"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <div className={styles.contact}><S01Contact /></div>
        </div>
      </div>
    </section>
  );
}
