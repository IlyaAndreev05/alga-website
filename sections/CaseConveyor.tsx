import type { LucideIcon } from 'lucide-react';
import s from './S09.module.css';

// Adapted from motion-library/belts.js, scene 4.1. All distances are in belt units.
export function Rollers() {
  return (
    <svg aria-hidden="true" className={s.track}>
      <defs>
        {['front', 'side', 'cap'].map((face) => (
          <linearGradient key={face} id={`case-${face}`} x2=".22" y2="1">
            <stop stopColor={`var(--${face}-light)`} />
            <stop offset="1" stopColor={`var(--${face}-dark)`} />
          </linearGradient>
        ))}
        <pattern id="case-grain" width="31" height="27" patternUnits="userSpaceOnUse">
          <path d="M0 4h3m12 7h4m-7 11h3M24 2h2m2 15h1M5 13h2" stroke="var(--stamp)" opacity=".18" />
        </pattern>
        <path id="case-route" />
      </defs>
      <g fill="none" stroke="var(--ink)">
        <use href="#case-route" strokeWidth="157" transform="translate(0 13)" opacity=".15" />
        <use href="#case-route" strokeWidth="156" transform="translate(0 7)" />
        <use href="#case-route" stroke="var(--muted)" strokeWidth="153" />
        <use href="#case-route" stroke="var(--rail)" strokeWidth="149" />
        <use href="#case-route" strokeWidth="144" />
        <use href="#case-route" stroke="var(--steel)" strokeWidth="132" />
        <use href="#case-route" stroke="var(--roller)" strokeWidth="128" strokeDasharray="21 3" />
        <use
          href="#case-route"
          stroke="var(--metal)"
          strokeWidth="124"
          strokeDasharray="15 9"
          strokeDashoffset="-2"
        />
        <use
          className={s.glint}
          href="#case-route"
          strokeDashoffset="-8"
          stroke="var(--paper)"
          strokeWidth="122"
          strokeDasharray="3 21"
        />
        <use href="#case-route" strokeWidth="120" opacity=".12" />
        <use href="#case-route" strokeWidth="149" strokeDasharray="2 94" opacity=".24" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} data-axle="">
          <circle r="13" fill="var(--steel)" stroke="var(--rail)" strokeWidth="2" />
          <circle r="8" fill="var(--metal)" />
          <path className={s.spindle} d="M-5-3h10v6H-5z" fill="var(--ink)" />
        </g>
      ))}
    </svg>
  );
}

export function Carton({ name, icon: Icon }: { name: string; icon: LucideIcon }) {
  return (
    <svg viewBox="-97 -126 194 126" aria-hidden="true">
      <path d="M-99 4l163 8 47-31-39-21Z" fill="var(--ink)" opacity=".32" />
      <g className={s.edge} stroke="var(--ink)" strokeWidth="1.7" strokeLinejoin="round">
        <path fill="var(--inside)" d="M-97-101l34-25H97l-34 25Z" />
        <path fill="url(#case-side)" d="M63-101l34-25v101L63 0Z" />
        <g data-flaps="" fill="url(#case-cap)">
          <path d="M-97-101l34-25 80 0-34 25Z" />
          <path d="M63-101l34-25 -80 0-34 25Z" />
        </g>
        <path fill="url(#case-front)" d="M-97-101H63V0H-97Z" />
      </g>
      <path fill="url(#case-grain)" d="M-97-101H63V0H-97Z" />
      <path
        className={s.shine}
        d="M-96-99H62L96-124"
        fill="none"
        stroke="var(--cap-light)"
        strokeWidth="2"
      />
      <path
        stroke="var(--stamp)"
        fill="none"
        strokeWidth="2.6"
        transform="translate(69 -52) skewY(-36)"
        d="M1 28h20M6 24V5L2 10m4-5 4 5m6 14V5l-4 5m4-5 4 5"
      />
      <path d="M-89-6h24m4 0h11m83 0h22" stroke="var(--side-dark)" strokeWidth="2" />
      <Icon x="-83" y="-68" width="31" height="31" strokeWidth="1.7" />
      <text x="5" y="-54" textAnchor="middle" fontSize="18" fontWeight="600" fill="var(--ink)">
        {name}
      </text>
      <g fill="var(--ink)" transform="translate(-37 -45) scale(.78 .85)">
        {[0, 20, 40, 60, 80].map((x) => (
          <path
            key={x}
            transform={`translate(${x})`}
            d="M0 0h3v20H0zM5 0h1v20H5zM8 0h5v20H8zM15 0h2v20h-2z"
          />
        ))}
      </g>
    </svg>
  );
}

const mod = (n: number, length: number) => ((n % length) + length) % length;

function route(stage: HTMLElement) {
  const scale = Math.min(1.35, Math.max(0.62, stage.clientWidth / 1160));
  const w = stage.clientWidth / scale,
    h = stage.clientHeight / scale;
  const narrow = w < 930;
  const left = narrow ? Math.max(108, w * 0.2) : w * 0.205,
    y = 122,
    bottom = h - 102;
  const radius = narrow ? 94 : 110;
  // Extend the loop offscreen to keep adjacent cartons apart on tight turns.
  const margin = Math.max(156, (1470 - w) / 2);
  const path = `M-${margin} ${y}H${left - radius}a${radius} ${radius} 0 0 1 ${radius} ${radius}V${bottom - radius}a${radius} ${radius} 0 0 0 ${radius} ${radius}H${w + margin}`;
  const length = w + 2 * margin + bottom - y + (Math.PI - 4) * radius;

  // Parameterise both quarter turns by arc length, keeping boxes upright.
  function point(distance: number) {
    const arc = (Math.PI * radius) / 2;
    let d = distance - left + radius - margin;
    if (d < 0) return [left - radius + d, y];
    if (d < arc)
      return [left - radius + radius * Math.sin(d / radius), y + radius * (1 - Math.cos(d / radius))];
    d -= arc;
    if (d < bottom - y - 2 * radius) return [left, y + radius + d];
    d -= bottom - y - 2 * radius;
    if (d < arc)
      return [
        left + radius * (1 - Math.cos(d / radius)),
        bottom - radius + radius * Math.sin(d / radius),
      ];
    return [left + radius + d - arc, bottom];
  }

  const svg = stage.querySelector('svg')!;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.querySelector('#case-route')!.setAttribute('d', path);
  svg.querySelectorAll('[data-axle]').forEach((node, i) => {
    const x = i < 2 ? 28 + i * Math.min(76, Math.max(33, left - radius - 28)) : w - 32 - (i - 2) * 76;
    node.setAttribute('transform', `translate(${x} ${(i < 2 ? y : bottom) + 78})`);
  });
  return { w, scale, carton: narrow ? 0.88 : 1, point, length };
}

export function connectConveyor(
  stage: HTMLElement,
  dialog: HTMLDialogElement,
  setPaused: (paused: boolean) => void,
) {
  const boxes = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-parcel]'));
  const mediaQuery = '(prefers-reduced-motion: reduce)';
  const media = matchMedia(mediaQuery);
  let belt = route(stage);
  let offset = 0.18,
    paused = media.matches,
    visible = false,
    held = false;
  let frame = 0,
    last = 0;
  const location = (i: number) => mod(offset + i / boxes.length, 1) * belt.length;
  let keyboardFocus = false;
  function focusChanged(event: FocusEvent) {
    keyboardFocus =
      event.type === 'focusin' &&
      event.target instanceof Element &&
      event.target.matches('[data-parcel]:focus-visible');
    schedule();
  }

  function draw() {
    const { w, scale, carton, point } = belt;
    boxes.forEach((box, i) => {
      const [fromRight, y] = point(location(i));
      const x = w - fromRight;
      const size = carton * scale;
      box.style.transform = `translate3d(${x * scale - 97 * size}px,${(y + 32) * scale - 126 * size}px,0) scale(${size})`;
      const tabIndex = x < 0 || x > w ? -1 : 0;
      if (box.tabIndex !== tabIndex) box.tabIndex = tabIndex;
    });
  }

  function schedule() {
    const running = visible && !document.hidden && !paused && !held && !keyboardFocus && !dialog.open;
    const rolling = running && !media.matches;
    if (stage.hasAttribute('data-rolling') !== rolling) stage.toggleAttribute('data-rolling', rolling);
    if (running) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = last = 0;
    }
  }

  function tick(now: number) {
    frame = 0;
    const dt = last ? Math.min(40, now - last) : 0;
    last = now;
    // The right-hand bend mirrors the path, so decreasing distance moves cartons right.
    offset = mod(offset - (dt * 0.069) / belt.length, 1);
    draw();
    schedule();
  }

  function togglePause() {
    paused = !paused;
    setPaused(paused);
    schedule();
  }

  function preference() {
    paused = media.matches;
    setPaused(paused);
    schedule();
  }

  function press() {
    held = true;
    schedule();
  }
  function release() {
    held = false;
    schedule();
  }

  const viewport = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    schedule();
  });
  const resize = new ResizeObserver(() => {
    belt = route(stage);
    draw();
  });
  viewport.observe(stage);
  resize.observe(stage);
  stage.addEventListener('pointerdown', press);
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  stage.addEventListener('focusin', focusChanged);
  stage.addEventListener('focusout', focusChanged);
  document.addEventListener('visibilitychange', schedule);
  dialog.addEventListener('close', schedule);
  media.addEventListener('change', preference);
  setPaused(paused);
  draw();
  return {
    schedule,
    togglePause,
    destroy() {
      cancelAnimationFrame(frame);
      stage.removeAttribute('data-rolling');
      resize.disconnect();
      viewport.disconnect();
      stage.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      stage.removeEventListener('focusin', focusChanged);
      stage.removeEventListener('focusout', focusChanged);
      document.removeEventListener('visibilitychange', schedule);
      dialog.removeEventListener('close', schedule);
      media.removeEventListener('change', preference);
    },
  };
}
