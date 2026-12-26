'use client';
import { copy, situations } from '@/config/content/S06';
import { SelectControl } from '@/components/FormField';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  PackageOpen,
  Clock3,
  ChartNoAxesCombined,
  Warehouse,
  SearchCheck,
  Factory,
  Boxes,
} from 'lucide-react';
import css from './S06.module.css';

const icons = [PackageOpen, Clock3, ChartNoAxesCombined, Warehouse, SearchCheck, Factory, Boxes];

function Distribution() {
  const [local, setLocal] = useState(60);
  return (
    <label className={css.split}>
      <span className="small">{copy.example}</span>
      <input className="ym-disable-keys"
        type="range"
        min={0}
        max={100}
        value={local}
        onChange={(event) => setLocal(event.currentTarget.valueAsNumber)}
      />
      <span className={css.cities}>
        {copy.cities.map((city, i) => (
          <span key={city}>
            {city} {i ? 100 - local : local} {copy.unit}
          </span>
        ))}
      </span>
    </label>
  );
}

export default function S06() {
  const [index, setIndex] = useState(0);
  const [person, question, cost, benefit, action] = situations[index];
  const Icon = icons[index];
  function choose(next: number) {
    setIndex(next);
  }
  return (
    <section className="section" id="s06" aria-labelledby="s06-title">
      <div className="wrap">
        <h2 id="s06-title">{copy.title}</h2>
        <p className={`lead ${css.intro}`}>{copy.copy}</p>
        <div className={css.grid}>
          <div>
            <span className="kicker">{copy.label}</span>
            <div className={css.options} role="group" aria-label={copy.button}>
              {situations.map(([name], i) => (
                <button type="button" key={name} onClick={() => choose(i)} aria-pressed={i === index}>
                  {name}
                  <ArrowRight size={22} aria-hidden />
                </button>
              ))}
            </div>
            <label className={css.mobile}>
              <SelectControl
                aria-label={copy.button}
                value={index}
                onChange={(event) => choose(Number(event.target.value))}
              >
                {situations.map(([name], i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </SelectControl>
              <ChevronDown aria-hidden />
            </label>
          </div>
          <div className={css.panel}>
            <div key={person} aria-live="polite" className={css.answer}>
              <Icon size={56} strokeWidth={1.6} aria-hidden />
              <h3>{question}</h3>
              <p>{cost}</p>
              <p>
                <strong>{benefit}</strong>
              </p>
            </div>
            {index === 5 && <Distribution />}
            <a href="#s07" className="btn" onClick={() => choose(index)}>
              {action}
              <ArrowDown size={20} aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
