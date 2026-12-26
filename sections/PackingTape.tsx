'use client';
import { IconButton } from '@/components/ui/Action';
import { t } from '@/config/content/PackingTape';
import { useEffect, useRef, useState } from 'react';
import s from './PackingTape.module.css';

function Roll() {
  return (
    <g className={s.travel}>
      <g className={s.lift}>
        <ellipse cx="15" cy="42" rx="61" ry="10" fill="var(--ink)" opacity=".18" />
        {/* Two offset rings. The opening in the rear ring stays transparent. */}
        <g mask="url(#s16-hole)">
          <circle cx="29.44" cy="-20.24" r="52" fill="url(#s16-shell)" />
          <path d="M-29.5 -42.8 0 -63.1 59 22.6 29.5 42.8Z" fill="url(#s16-shell)" />
          <circle r="35" fill="url(#s16-bore)" />
        </g>
        <circle r="43" fill="none" stroke="url(#s16-rim)" strokeWidth="18" />
        <circle r="35.5" fill="none" stroke="var(--core)" strokeWidth="3" />
        {Array.from({ length: 7 }, (_, i) => (
          <circle key={i} r={38 + i * 2} fill="none" stroke="var(--paper)" opacity=".43" />
        ))}
        <g className={s.spin}>
          <path d="M-4 -51H4V-38H-4Z" fill="var(--ink)" />
          <path d="M-25 30Q-10 41 9 38" fill="none" stroke="var(--orange)" strokeWidth="5" />
        </g>
        <path
          d="M-33 -34Q-10 -52 14 -44"
          fill="none"
          stroke="var(--paper)"
          strokeWidth="5"
          opacity=".65"
        />
      </g>
    </g>
  );
}

export default function PackingTape() {
  const button = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [play, setPlay] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(button.current!);
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', update);
    };
  }, []);

  return (
    <IconButton
      ref={button}
      className={s.scene}
      data-visible={visible}
      disabled={reduced}
      aria-hidden={reduced}
      aria-label={t.replay + ' «' + t.brand + '»'}
      onClick={() => setPlay((n) => n + 1)}
    >
      <svg viewBox="-12 -185 601 362" aria-hidden="true" strokeLinejoin="round">
        <defs>
          <linearGradient id="s16-front" x2="1" y2="1">
            <stop stopColor="var(--cardboard)" />
            <stop offset="1" stopColor="var(--kraft)" />
          </linearGradient>
          <linearGradient id="s16-side" x2="1" y2="1">
            <stop stopColor="var(--side)" />
            <stop offset="1" stopColor="var(--core)" />
          </linearGradient>
          <linearGradient id="s16-top" x2="0" y2="1">
            <stop stopColor="var(--cardboard)" />
            <stop offset="1" stopColor="var(--lid)" />
          </linearGradient>
          <linearGradient id="s16-film" x2="0" y2="1">
            {[0.78, 0.28, 0.12, 0.52, 0.11, 0.22, 0.82].map((opacity, i) => (
              <stop key={i} offset={i / 6} stopColor="var(--paper)" stopOpacity={opacity} />
            ))}
          </linearGradient>
          <linearGradient
            id="s16-shell"
            gradientUnits="userSpaceOnUse"
            x1="-29"
            y1="-43"
            x2="29"
            y2="43"
          >
            {['rim', 'milk', 'core', 'milk', 'rim'].map((color, i) => (
              <stop key={i} offset={i / 4} stopColor={`var(--${color})`} />
            ))}
          </linearGradient>
          <linearGradient id="s16-rim" x2="1" y2="1">
            <stop stopColor="var(--milk)" />
            <stop offset=".54" stopColor="var(--rim)" />
            <stop offset="1" stopColor="var(--milk)" />
          </linearGradient>
          <linearGradient id="s16-bore" x2="1" y2="1">
            <stop stopColor="var(--cardboard)" />
            <stop offset=".48" stopColor="var(--print)" />
            <stop offset="1" stopColor="var(--cardboard)" />
          </linearGradient>
          <clipPath id="s16-front-opening">
            <circle r="34" />
          </clipPath>
          <mask id="s16-hole" maskUnits="userSpaceOnUse" x="-60" y="-80" width="150" height="140">
            <rect x="-60" y="-80" width="150" height="140" fill="var(--white)" />
            <circle
              cx="29.44"
              cy="-20.24"
              r="34"
              clipPath="url(#s16-front-opening)"
              fill="var(--black)"
            />
          </mask>
          <pattern id="s16-grain" patternUnits="userSpaceOnUse" width="24" height="24">
            <path
              d="M0 0V24M5 0V24M10 0V24M15 0V24M20 0V24M1 3l4 1m6 8h3m4 10h2M5 16h2m11-9h3"
              stroke="var(--print)"
              opacity=".11"
            />
            <path d="M7 2h4m4 14h3M1 20h4m15-7h2" stroke="var(--milk)" opacity=".4" />
          </pattern>
        </defs>
        <path d="M0 0 141 -97H577L436 0Z" fill="url(#s16-top)" />
        <path d="M436 0 577 -97V61L436 158Z" fill="url(#s16-side)" />
        <path d="M0 0H436V158H0Z" fill="url(#s16-front)" />
        <path d="M0 158V0L141 -97H577V61L436 158Z" fill="url(#s16-grain)" />
        <path d="M0 0H436L577 -97" stroke="var(--lid)" strokeWidth="2" fill="none" />
        <path d="M70.4 -48.4H506.4V8" stroke="var(--print)" strokeWidth="2.8" fill="none" />
        <g fill="var(--print)">
          <text x="29" y="80" fontSize="74" fontWeight="700" letterSpacing="-4">
            {t.brand}
          </text>
          <path
            d="M35 133H68M43 127V104l-7 8m7-8 7 8m10 15V104l-7 8m7-8 7 8"
            fill="none"
            stroke="var(--print)"
            strokeWidth="3"
          />
          <path
            d="M301 117H405"
            stroke="var(--print)"
            strokeWidth="32"
            strokeDasharray="4 2 2 3 6 2 1 4 3 1"
          />
        </g>
        <g key={play}>
          <g transform="translate(55.68 -38.28) skewX(-55.49)">
            <g className={s.strip}>
              <rect
                y="-20.24"
                width="436"
                height="20.24"
                fill="url(#s16-film)"
                stroke="var(--paper)"
                strokeOpacity=".58"
              />
              <path d="M66 -20H90L126 0H106ZM324 -20H333L362 0H355Z" fill="var(--paper)" opacity=".45" />
            </g>
          </g>
          <g transform="translate(55.68 -90.28)">
            <Roll />
          </g>
          <g className={s.cut}>
            <g transform="rotate(26)">
              <path d="M0 0 9 -28 33 -24 17 -6Z" fill="var(--line)" stroke="var(--ink)" />
              <rect x="12" y="-65" width="23" height="47" rx="4" fill="var(--ink)" />
              <rect x="17" y="-58" width="13" height="28" rx="3" fill="var(--orange)" />
            </g>
          </g>
        </g>
      </svg>
    </IconButton>
  );
}
