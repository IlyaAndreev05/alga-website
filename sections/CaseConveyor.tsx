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
          href="#case-route"
          strokeDashoffset="-8"
          stroke="var(--paper)"
          strokeWidth="122"
          strokeDasharray="4 20"
        />
        <use href="#case-route" strokeWidth="120" opacity=".12" />
        <use href="#case-route" strokeWidth="149" strokeDasharray="2 94" opacity=".24" />
      </g>
      <g fill="var(--orange)" data-arrows="">
        {[0, 53, 106].map((x) => (
          <path key={x} transform={`translate(${x})`} d="M0 0h28l25 35-25 35H0l25-35Z" />
        ))}
      </g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} data-axle="">
          <circle r="13" fill="var(--steel)" stroke="var(--rail)" strokeWidth="2" />
          <circle r="8" fill="var(--metal)" />
          <path d="M-5-3h10v6H-5z" fill="var(--ink)" />
        </g>
      ))}
    </svg>
  );
}

export function Carton({ name, icon: Icon }: { name: string; icon: LucideIcon }) {
  return (
    <svg viewBox="-97 -126 194 126" aria-hidden="true">
      <path d="M-99 4l163 8 47-31-39-21Z" fill="var(--ink)" opacity=".32" />
      <g stroke="var(--ink)" strokeWidth="1.7" strokeLinejoin="round">
        <path fill="var(--inside)" d="M-97-101l34-25H97l-34 25Z" />
        <path fill="url(#case-side)" d="M63-101l34-25v101L63 0Z" />
        <g data-flaps="" fill="url(#case-cap)">
          <path d="M-97-101l34-25 80 0-34 25Z" />
          <path d="M63-101l34-25 -80 0-34 25Z" />
        </g>
        <path className={s.edge} fill="url(#case-front)" d="M-97-101H63V0H-97Z" />
      </g>
      <path fill="url(#case-grain)" d="M-97-101H63V0H-97Z" />
      <path d="M-96-99H62L96-124" fill="none" stroke="var(--cap-light)" strokeWidth="2" />
      <path
        stroke="var(--stamp)"
        fill="none"
        strokeWidth="2.6"
        transform="translate(69 -52) skewY(-36)"
        d="M1 28h20M6 24V5L2 10m4-5 4 5m6 14V5l-4 5m4-5 4 5"
      />
      <path d="M-89-6h24m4 0h11m83 0h22" stroke="var(--side-dark)" strokeWidth="2" />
      <Icon x="-83" y="-68" width="31" height="31" strokeWidth="1.7" />
      <text x="0" y="-54" textAnchor="middle" fontSize="19" fontWeight="750" fill="var(--ink)">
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
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function ease(t: number, start: number, end: number) {
  const u = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
}

function route(stage: HTMLElement) {
  const scale = Math.min(1.35, Math.max(0.62, stage.clientWidth / 1160));
  const w = stage.clientWidth / scale,
    h = stage.clientHeight / scale;
  const narrow = w < 930;
  const left = narrow ? w * 0.255 : w * 0.31,
    y = 122,
    bottom = h - 102;
  const radius = narrow ? 94 : 110;
  const dock = narrow ? w * 0.68 : w - 237;
  // Extend the loop offscreen to keep adjacent cartons apart on tight turns.
  const margin = Math.max(156, (1210 - w) / 2);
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
  const arrows = [w - 220, y - 35];
  svg.querySelector('[data-arrows]')!.setAttribute('transform', `translate(${arrows.join(' ')})`);
  svg.querySelectorAll('[data-axle]').forEach((node, i) => {
    const x = i < 2 ? 32 + i * Math.min(76, left - radius) : w - 32 - (i - 2) * 76;
    node.setAttribute('transform', `translate(${x} ${(i < 2 ? y : bottom) + 78})`);
  });
  return { w, h, scale, carton: narrow ? 0.88 : 1, point, length, dock, margin, bottom };
}

export function connectConveyor(
  stage: HTMLElement,
  kinds: number,
  select: (index: number | null) => void,
  setPaused: (paused: boolean) => void,
) {
  const boxes = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-parcel]'));
  const doors = boxes.map((box) => box.querySelector('[data-flaps]')!.children);
  const sheet = stage.querySelector('article')!;
  // Paint the roller bed once. Move the belt seams independently of the SVG.
  const seams = boxes.map(() => {
    const seam = document.createElement('span');
    seam.className = s.seam;
    seam.setAttribute('aria-hidden', 'true');
    stage.insertBefore(seam, boxes[0]);
    return seam;
  });
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let belt = route(stage);
  let offset = 0.18,
    travel = 0,
    progress = 0,
    duration = 0;
  let chosen = -1,
    closing = false,
    paused = media.matches,
    visible = false,
    held = false;
  let source: HTMLElement | null = null,
    queued: (() => void) | null = null;
  let frame = 0,
    last = 0;
  let sw = sheet.offsetWidth,
    sh = sheet.offsetHeight;
  const location = (i: number) => mod(offset + i / boxes.length, 1) * belt.length;
  let keyboardFocus = false;
  function focusChanged(event: FocusEvent) {
    keyboardFocus = event.type === 'focusin' &&
      event.target instanceof Element && event.target.matches('[data-parcel]:focus-visible');
    schedule();
  }

  function draw() {
    const { w, h, scale, carton, point, length, bottom } = belt;
    const dock = chosen < 0 ? belt.dock : point(location(chosen))[0];
    boxes.forEach((box, i) => {
      // Only neighbouring parcels can wrap, beyond the edge of the screen.
      const d = location(i);
      const [x, y] = point(d);
      const seam = mod(d + length / boxes.length / 2, length);
      const [sx, sy] = point(seam);
      const [nx, ny] = point(seam + 1);
      const angle = Math.atan2(ny - sy, nx - sx);
      seams[i].style.transform = `translate3d(${sx * scale}px,${sy * scale}px,0) rotate(${angle}rad) scale(${scale})`;
      const size = carton * scale;
      box.style.transform = `translate3d(${x * scale - 97 * size}px,${(y + 32) * scale - 126 * size}px,0) scale(${size})`;
      const active = i === chosen;
      const tabIndex = x < 0 || x > w ? -1 : 0;
      if (box.tabIndex !== tabIndex) box.tabIndex = tabIndex;
      const inert = chosen >= 0 && (!active || progress === 1);
      if (box.inert !== inert) box.inert = inert;
    });
    if (chosen < 0) return;
    const angle = ease(progress, 0.49, 0.61) * 2.15;
    const dx = 80 * Math.cos(angle),
      dy = -80 * Math.sin(angle);
    doors[chosen][0].setAttribute('d', `M-97-101l34-25 ${dx} ${dy} -34 25Z`);
    doors[chosen][1].setAttribute('d', `M63-101l34-25 ${-dx} ${dy} -34 25Z`);

    const lift = ease(progress, 0.61, 0.74);
    const grow = ease(progress, 0.74, 0.87);
    const lower = ease(progress, 0.87, 1);
    sheet.style.visibility = lift ? 'visible' : 'hidden';
    sheet.inert = progress !== 1;
    if (!lift) return;
    const base = (bottom + 32) * scale;
    const size = scale * carton;
    const sheetScale = lerp(Math.min(106 / sw, 95 / sh) * size, 1, grow);
    const finalX = Math.min(dock * scale, w * scale - sw / 2 - 12);
    const cx = lerp(dock * scale - 14 * size, finalX, grow);
    const raised = lerp(base - 54 * size, base - 250 * size, lift);
    const cy = lerp(lerp(raised, sh / 2 + 12, grow), h * scale - sh / 2 - 18, lower);
    // Mask the lower edge at the lip of the box until the paper clears both lids.
    const hidden = Math.max(0, sh / 2 + (cy - base + 101 * size) / sheetScale);
    sheet.style.clipPath = lift < 1 ? `inset(0 0 ${hidden}px 0)` : 'none';
    sheet.style.transform = `translate(${cx - sw / 2}px,${cy - sh / 2}px) scale(${sheetScale})`;
  }

  function schedule() {
    const moving = chosen < 0 ? !paused && !held && !keyboardFocus : closing || progress < 1;
    if (visible && !document.hidden && moving) {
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
    if (chosen < 0) {
      offset = mod(offset + (dt * 0.069) / belt.length, 1);
    } else {
      const previous = progress;
      const step = media.matches ? 1 : dt / (closing ? 780 : duration);
      progress = Math.min(1, Math.max(0, progress + (closing ? -step : step)));
      // Only advance the belt on approach. Closing folds the paper and lids
      // back in without rewinding the other cartons.
      if (!closing && previous < 0.49) {
        const advance = ease(progress, 0, 0.49) - ease(previous, 0, 0.49);
        offset = mod(offset + travel * advance, 1);
      }
    }
    draw();
    if (chosen >= 0 && closing && progress <= 0.49) {
      const next = queued;
      queued = null;
      chosen = -1;
      progress = 0;
      select(null);
      draw();
      if (next) next();
      else if (
        source &&
        (document.activeElement === document.body || stage.contains(document.activeElement))
      ) {
        source.focus({ preventScroll: true });
      }
    } else if (progress === 1) {
      sheet.querySelector('button')!.focus({ preventScroll: true });
    }
    schedule();
  }

  function choose(index: number, trigger: HTMLElement, exact = false) {
    if (chosen >= 0) {
      const same = exact ? chosen === index : chosen % kinds === index;
      queued = same ? null : () => choose(index, trigger, exact);
      closing = true;
    } else {
      chosen = index;
      if (!exact) {
        // A product shortcut picks a real parcel nearest the first bend.
        const distance = (i: number) => Math.abs(location(i) - belt.length * 0.34);
        for (let i = index + kinds; i < boxes.length; i += kinds) {
          if (distance(i) < distance(chosen)) chosen = i;
        }
      }
      source = trigger;
      closing = false;
      const goal = belt.length - belt.margin - belt.w + belt.dock;
      travel = Math.max(0, goal - location(chosen)) / belt.length;
      duration = 1200 + Math.min(1400, travel * belt.length);
      if (!travel) progress = 0.49;
      select(chosen);
    }
    schedule();
  }

  function close() {
    if (chosen < 0) return;
    queued = null;
    closing = true;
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
  function escape(e: KeyboardEvent) {
    if (visible && e.key === 'Escape' && !document.querySelector('dialog[open]')) close();
  }

  const viewport = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    schedule();
  });
  const resize = new ResizeObserver(() => {
    if (stage.clientWidth !== Math.round(belt.w * belt.scale) ||
        stage.clientHeight !== Math.round(belt.h * belt.scale)) {
      belt = route(stage);
    }
    sw = sheet.offsetWidth;
    sh = sheet.offsetHeight;
    draw();
  });
  viewport.observe(stage);
  resize.observe(stage);
  resize.observe(sheet);
  stage.addEventListener('pointerdown', press);
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  stage.addEventListener('focusin', focusChanged);
  stage.addEventListener('focusout', focusChanged);
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('keydown', escape);
  media.addEventListener('change', preference);
  setPaused(paused);
  draw();
  return {
    choose,
    close,
    togglePause,
    destroy() {
      cancelAnimationFrame(frame);
      seams.forEach((seam) => seam.remove());
      resize.disconnect();
      viewport.disconnect();
      stage.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      stage.removeEventListener('focusin', focusChanged);
      stage.removeEventListener('focusout', focusChanged);
      document.removeEventListener('visibilitychange', schedule);
      document.removeEventListener('keydown', escape);
      media.removeEventListener('change', preference);
    },
  };
}
