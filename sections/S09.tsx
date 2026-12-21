'use client';
import { copy, examples } from '@/config/content/S09';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Pause, Play, X } from 'lucide-react';
import { connectConveyor, Carton, Rollers } from './CaseConveyor';
import s from './S09.module.css';

export default function S09() {
  const stage = useRef<HTMLDivElement>(null);
  const belt = useRef<ReturnType<typeof connectConveyor> | null>(null);
  const [selected, select] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const current = examples[(selected ?? 0) % examples.length];

  useEffect(() => {
    const controller = connectConveyor(stage.current!, examples.length, select, setPaused);
    belt.current = controller;
    return () => {
      controller.destroy();
      belt.current = null;
    };
  }, []);

  return (
    <section id="s09" className="section">
      <div className="wrap">
        <div className={s.head}>
          <h2>{copy.title}</h2>
          <div>
            <p className="lead">{copy.intro}</p>
            <div className={s.reviews}>
              <span>{copy.reviews}</span>
              {copy.sources.map(([label, url]) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                  {label} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className={s.controls}>
          {examples.map(({ name, icon: Icon }, i) => (
            <button
              key={name}
              type="button"
              aria-expanded={selected !== null && selected % examples.length === i}
              aria-controls="shipment-story"
              data-goal="case_view" onClick={(e) => belt.current?.choose(i, e.currentTarget)}
            >
              <Icon size={20} aria-hidden="true" />
              {name}
            </button>
          ))}
          <button
            type="button"
            aria-label={paused ? copy.play : copy.pause}
            title={paused ? copy.play : copy.pause}
            onClick={() => belt.current?.togglePause()}
          >
            {paused ? <Play size={19} /> : <Pause size={19} />}
          </button>
        </div>
      </div>
      <div ref={stage} className={s.stage}>
        <Rollers />
        {examples.map(({ name, icon, mark }, i) => (
          <button
            type="button"
            key={i}
            className={s.box}
            data-parcel={i}
            aria-label={`${selected === i ? copy.close : copy.open} · ${name}`}
            aria-controls="shipment-story"
            aria-expanded={selected === i}
            data-goal="case_view" onClick={(e) => belt.current?.choose(i, e.currentTarget, true)}
          >
            <Carton name={mark} icon={icon} />
          </button>
        ))}
        <article id="shipment-story" aria-labelledby="shipment-title" className={s.story}>
          <header>
            <span className={s.code} aria-hidden="true" />
            <button type="button" aria-label={copy.close} onClick={() => belt.current?.close()}>
              <X size={22} />
            </button>
          </header>
          <h3 id="shipment-title">
            {current.name}{current.market && ' · ' + current.market}
          </h3>
          <dl>
            {current.story.map((step, index) => (
              <div key={step}>
                <dt>{(current.scenario ? copy.scenarioLabels : copy.labels)[index]}</dt>
                <dd>{step}</dd>
              </div>
            ))}
          </dl>
          <Link
            className="btn hot"
            href="/calculator"
          >
            {copy.action}
            <ArrowRight size={20} />
          </Link>
        </article>
      </div>
    </section>
  );
}
