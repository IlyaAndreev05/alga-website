'use client';
import { tour } from '@/config/content/S24';

import { site } from '@/config/site';

import { publicPath } from '@/lib/paths';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import s from './S24.module.css';

export default function S24() {
  return (
    <section id="s24" className={`section ${s.tour}`} aria-labelledby="tour-title">
      <div className={`wrap ${s.layout}`}>
        <div className={s.intro}>
          <h2 id="tour-title">{tour.title}</h2>
          <div className={s.photo}>
            <Image src={publicPath('/images/dock.webp')} fill sizes="(max-width: 760px) 92vw, 48vw" alt={tour.photo} />
          </div>
        </div>
        <div className={s.pass}>
          <h3>{tour.route}</h3>
          <ol>
            {tour.stops.map(([name, description], i) => (
              <li key={name}>
                <span aria-hidden>{i + 1}</span>
                <div>
                  <strong>{name}</strong>
                  <p className="small">{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <a className="btn" href={site.phoneHref}>
              {site.call} · {site.contact}
            </a>
        </div>
      </div>
    </section>
  );
}
