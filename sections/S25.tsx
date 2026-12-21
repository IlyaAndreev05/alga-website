'use client';
import { content } from '@/config/content/S25';

import { site } from '@/config/site';

import { ArrowUpRight, Download } from 'lucide-react';
import { publicPath } from '@/lib/paths';
import s from './S25.module.css';

export default function S25() {
  return (
    <section id="s25" className={s.section} aria-labelledby="contract-title">
      <article className={s.stack}>
        <div className={s.sheet}>
          <div className={s.header}>
            <span>{content.code}</span>
            <span aria-hidden>·</span>
            <span>{content.category}</span>
            <span className={s.barcode} aria-hidden />
          </div>
          <h2 id="contract-title">{content.title}</h2>
          <p>{content.intro}</p>
          <div className={s.actions}>
            <a className="btn hot" href={site.phoneHref}>
              {site.call} · {site.contact}
            </a>
            <a className={s.link} href={publicPath(content.sample)} download>
              <Download size={18} aria-hidden />{content.secondary}
            </a>
          </div>
        </div>
      </article>
    </section>
  );
}
