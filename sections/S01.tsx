'use client';
import { main } from '@/config/content/S01';

import { TypeWaves } from './TypeWaves';
import { publicPath } from '@/lib/paths';
import { Pause, Play } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useState } from 'react';
import styles from './S01.module.css';

import { site } from '@/config/site';
import S01Contact from './S01Contact';

export default function S01() {
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(false);
  const activate = () => setActive(true);
  return (
    <section id="s01" className={`section ${styles.hero} ${styles.main}`}>
      <TypeWaves paused={paused} text={main.slogan} />
      <svg width="0" height="0" aria-hidden="true" className={styles.key}>
        <defs>
          {/* Key out the saturated orange studio backdrop without swapping portraits. */}
          <filter id="studio-key" colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -15 0 15 1 13" />
          </filter>
        </defs>
      </svg>
      <div data-frame="" className={styles.frame}>
        <div data-intro="" className={`wrap ${styles.intro}`}>
          <h1>{site.offer.map(line => <span key={line}>{line} </span>)}</h1>
          <p className={styles.offerCaption}>{site.offerCaption}</p>
        </div>
        <div
          data-stage=""
          className={styles.stage}
          data-ready={active}
          onPointerEnter={activate}
          onPointerDown={activate}
          onFocusCapture={activate}
          style={{
            '--box-image': `url("${publicPath(site.teamPhoto)}")`,
            '--box-small': `url("${publicPath(site.teamSmall)}")`,
          } as CSSProperties}
        >
          <picture>
            <source media="(max-width: 560px)" srcSet={publicPath(site.teamSmall)} />
            <img
              src={publicPath(site.teamPhoto)}
              className={styles.base}
              alt={site.founders}
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          {active && [styles.smile, styles.up].map(layer => (
            <picture key={layer}>
              <source media="(max-width: 560px)" srcSet={publicPath('/images/duo-up-960.webp')} />
              <img src={publicPath('/images/duo-up.webp')} className={layer} alt="" decoding="async" />
            </picture>
          ))}
          <div className={styles.contact}><S01Contact /></div>
        </div>
      </div>
        <button
          className={styles.motion}
          aria-label={paused ? main.resume : main.pause}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
        </button>
    </section>
  );
}
