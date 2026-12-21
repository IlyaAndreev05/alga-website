'use client';
import { copy } from '@/config/content/S12';

import { site } from '@/config/site';

import { ArrowRight, ArrowUpRight, PackageCheck, ReceiptText } from 'lucide-react';
import styles from './S12.module.css';

export default function S12() {
  return (
    <section className={`section ${styles.section}`} id="s12">
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.intro}>
          <h2>{copy.title}</h2>
          <p>{copy.body}</p>
        </div>
        <div className={styles.ticket} aria-hidden="true">
          <div className={styles.top}>
            {copy.label}
            <span className={styles.barcode} />
          </div>
          <div className={styles.route}>
            <span><ReceiptText />{copy.from}</span>
            <ArrowRight />
            <span><PackageCheck />{copy.to}</span>
          </div>
          <p>{copy.note}</p>
        </div>
        <a className="btn" href={site.phoneHref}>
              {site.call} · {site.contact}
            </a>
      </div>
    </section>
  );
}
