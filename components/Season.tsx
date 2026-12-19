'use client';
import { useEffect, useState, type CSSProperties } from 'react';
import styles from './Tree.module.css';

const storageKey = 'alga:garland';
const labels = {
  name: 'Палитра',
  themes: ['Оранжевая', 'Картон', 'Молочная'],
  garland: 'Гирлянда',
  enable: 'Включить гирлянду',
  disable: 'Выключить гирлянду',
};

export function Lights() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    function restore() {
      try {
        setActive(sessionStorage.getItem(storageKey) === '1');
      } catch {
        // Storage can be disabled. The button still works in this document.
      }
    }
    restore();
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);

  function toggle() {
    setActive(!active);
    try {
      if (active) sessionStorage.removeItem(storageKey);
      else sessionStorage.setItem(storageKey, '1');
    } catch {
      // Keep the in-memory state when the browser blocks storage.
    }
  }

  return (
    <>
      <button
        type="button"
        className={styles.tree}
        aria-label={labels.garland}
        aria-pressed={active}
        title={active ? labels.disable : labels.enable}
        onClick={toggle}
      >
        <svg viewBox="0 0 36 42" aria-hidden="true">
          <path fill="var(--cardboard)" d="M15.5 33h5v7h-5z" />
          <path
            fill="var(--pine)"
            stroke="var(--pine)"
            strokeWidth="2"
            strokeLinejoin="round"
            d="M18 7 9 19l4-1-8 10 6-1-8 9q15 2 30 0l-8-9 6 1-8-10 4 1Z"
          />
          <path
            fill="none"
            stroke="var(--milk)"
            strokeLinecap="round"
            strokeWidth="1.4"
            d="M12 16q5 5 13 5M24 24q-7 6-15 6"
          />
          <g className={styles.bulbs}>
            <path fill="var(--gold)" d="m18 0 1.8 4 4.5.5-3.4 3 .9 4.4-3.8-2.2-3.8 2.2.9-4.4-3.4-3 4.5-.5Z" />
            <g fill="var(--orange)">
              <circle cx="19" cy="19.5" r="2.4" />
              <circle cx="11" cy="30" r="2.4" />
              <circle cx="26" cy="32" r="2.4" />
            </g>
            <circle cx="21" cy="26" r="2" fill="var(--gold)" />
            <circle cx="16" cy="34" r="1.8" fill="var(--milk)" />
          </g>
        </svg>
      </button>
      <div className="festoon" data-lit={active} aria-hidden="true">
        {Array.from({ length: 4 }, (_, j) => (
          <span key={j} className="wire">
            <svg viewBox="0 0 200 32" preserveAspectRatio="none">
              <path
                d="M0 0Q100 44 200 0"
                fill="none"
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                strokeWidth="1.7"
              />
            </svg>
            {Array.from({ length: 6 }, (_, i) => {
              const x = (i + 0.5) / 6;
              return (
                <i
                  key={i}
                  style={
                    {
                      left: x * 100 + '%',
                      top: x * (1 - x) * 275 + '%',
                      '--order': j * 6 + i,
                    } as CSSProperties
                  }
                />
              );
            })}
          </span>
        ))}
      </div>
    </>
  );
}

export function Preview() {
  return (
    <div className="controls small">
      <label>
        {labels.name}{' '}
        <select
          onChange={(e) => {
            document.documentElement.dataset.palette = e.target.value;
          }}
        >
          {labels.themes.map((label, index) => (
            <option value={index} key={label}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
