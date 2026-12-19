'use client';

import Link from 'next/link';
import { ArrowRight, Map as MapIcon, X } from 'lucide-react';
import { useState } from 'react';
import styles from './S31.module.css';

const copy = {
  title: 'Вот где нас найти',
  body: 'Наш склад в Казани. Перед выездом уточните адрес и номер ворот, чтобы водитель сразу подъехал к месту разгрузки.',
  cta: 'Контакты склада',
  sign: 'КАЗАНЬ',
  open: 'Показать Казань на OpenStreetMap',
  close: 'Закрыть карту',
  map: 'Обзорная карта Казани без отметки склада',
  credits: '© Участники OpenStreetMap',
  note: 'Перед поездкой запросите координаты ворот.',
};

export default function S31() {
  const [visible, setVisible] = useState(false);

  return (
    <section id="s31" className="section" aria-labelledby="s31-title">
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.copy}>
          <h2 id="s31-title">{copy.title}</h2>
          <p>{copy.body}</p>
          <Link className="btn" href="/contacts">
            {copy.cta}
            <ArrowRight aria-hidden size={20} />
          </Link>
        </div>
        <figure>
          <div className={styles.scene}>
            <svg preserveAspectRatio="xMidYMin meet" viewBox="0 0 640 360" aria-hidden="true">
              <rect width="640" height="360" fill="var(--milk)" />
              <circle cx="465" cy="142" r="127" fill="var(--orange)" />
              <path
                d="M0 234h56v-35h16v35h46v-13h34v37h293v-60h92v33h45v-74h20v74h38v129H0Z"
                fill="var(--cardboard)"
              />
              <path d="M0 264h640v96H0z" fill="var(--ink)" />
              <path d="M0 304h640" stroke="var(--milk)" strokeWidth="5" strokeDasharray="64 36" />
              <g transform="rotate(-5 310 160)" fill="var(--ink)">
                <path d="M155 196h13v175h-13zM450 196h13v175h-13z" />
                <rect x="68" y="85" width="495" height="132" rx="12" />
                <rect
                  x="68"
                  y="77"
                  width="495"
                  height="132"
                  rx="12"
                  stroke="var(--ink)"
                  strokeWidth="5"
                  fill="var(--paper)"
                />
                <text
                  transform="translate(315 166) scale(2.4)"
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fontWeight="800"
                  textLength="169"
                  lengthAdjust="spacingAndGlyphs"
                  fontSize="var(--sub)"
                >
                  {copy.sign}
                </text>
              </g>
            </svg>
            <button
              type="button"
              className={`btn light small ${styles.toggle}`}
              aria-expanded={visible}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <X size={18} aria-hidden /> : <MapIcon size={18} aria-hidden />}
              {visible ? copy.close : copy.open}
            </button>
            {visible && (
              <iframe
                title={copy.map}
                referrerPolicy="no-referrer"
                src="https://www.openstreetmap.org/export/embed.html?bbox=48.86,55.70,49.39,55.91&layer=mapnik"
              />
            )}
          </div>
          <figcaption className="small">
            {copy.note} {visible && <a href="https://www.openstreetmap.org/copyright">{copy.credits}</a>}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
