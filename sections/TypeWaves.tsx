import { useEffect, useRef } from 'react';
import styles from './TypeWaves.module.css';

// Cubic Bézier chains in a 1440 × 960 artboard: start, then two controls and end per segment.
const tracks = [
  [
    -130, 110, 180, -180, 170, 370, 410, 136, 650, -98, 760, 80, 820, 250, 880, 420, 1130, -125, 1570,
    130,
  ],
  [
    -80, 420, 200, 274, 430, 660, 608, 391, 786, 122, 920, 20, 1230, 164, 1540, 308, 1410, 465, 1570,
    294,
  ],
  [-100, 685, 66, 424, 540, 864, 408, 468, 276, 72, -30, 260, 111, 130, 252, 0, 418, 119, 660, -100],
  [
    830, 1060, 721, 795, 1000, 603, 1240, 688, 1480, 773, 1560, 580, 1360, 380, 1160, 180, 1005, 577,
    1171, 548, 1237, 536, 1258, 499, 1234, 437,
  ],
  [
    -100, 866, 230, 1030, 420, 815, 350, 630, 280, 445, -10, 541, 114, 733, 151.333, 779, 185.667,
    769.333, 217, 704,
  ],
  [
    1210, 1050, 1490, 784, 1142, 771, 1308, 590, 1474, 409, 1550, 150, 1294, 98, 1038, 46, 939, 355,
    1122, 353, 1187.33, 353, 1212, 319.333, 1196, 252,
  ],
  [-100, 292, 130, 75, 318, 506, 178, 495, 38, 484, -28, 860, 174, 1030],
  [-180, 928, 254, 615, 588, 910, 814, 650, 1040, 390, 1200, 890, 1600, 789],
];

const levels = [0.1, 0.14, 0.18];

function randomTone() {
  return Math.floor(Math.random() * levels.length);
}

// Compute arc lengths once per layout. Native SVG sampling would walk each
// curve from its start thousands of times on the first frame.
function sample(path: number[], sx: number, sy: number) {
  const points = [{ x: path[0] * sx, y: path[1] * sy, length: 0, tx: 0, ty: 0 }];
  for (let k = 0; k + 7 < path.length; k += 6) {
    for (let i = 1; i <= 80; i++) {
      const t = i / 80,
        u = 1 - t;
      const a = u ** 3,
        b = 3 * t * u * u,
        c = 3 * t * t * u,
        d = t ** 3;
      const x = (a * path[k] + b * path[k + 2] + c * path[k + 4] + d * path[k + 6]) * sx;
      const y = (a * path[k + 1] + b * path[k + 3] + c * path[k + 5] + d * path[k + 7]) * sy;
      const prev = points[points.length - 1];
      const length = prev.length + Math.hypot(x - prev.x, y - prev.y);
      points.push({ x, y, length, tx: 0, ty: 0 });
    }
  }
  // Smooth the direction over both sides of each bend.
  points.forEach((point, i) => {
    const start = points[Math.max(0, i - 4)];
    const end = points[Math.min(points.length - 1, i + 4)];
    point.tx = end.x - start.x;
    point.ty = end.y - start.y;
  });
  return points;
}

export function TypeWaves({ paused, text }: { paused: boolean; text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const toneIndices = useRef<number[][]>([]);
  useEffect(() => {
    if (!toneIndices.current.length) {
      toneIndices.current = tracks.map(() => Array.from({ length: 64 }, randomTone));
    }
    const words = text
      .split('•')
      .map((word) => word.trim())
      .filter(Boolean);
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx || !words.length) return;
    // Pre-mix white with the hero colour once. Opaque glyphs of the same
    // tone never increase brightness where two paths cross.
    const css = getComputedStyle(canvas);
    const paper = css.getPropertyValue('--paper');
    const stage = css.getPropertyValue('--stage');
    type Letter = { char: string; x: number; y: number; cos: number; sin: number };
    const layers = levels.map((alpha) => ({
      color: `color-mix(in srgb, ${paper} ${alpha * 100}%, ${stage})`,
      letters: [] as Letter[],
      count: 0,
    }));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false,
      disposed = false,
      frame = 0,
      last = 0;
    let paths: ReturnType<typeof sample>[] = [];
    let glyphs: { char: string; width: number; word: number }[] = [];
    let period = 0,
      cell = 0;

    function draw(c: CanvasRenderingContext2D) {
      c.resetTransform();
      c.clearRect(0, 0, canvas.width, canvas.height);
      for (const layer of layers) layer.count = 0;
      paths.forEach((points, index) => {
        const direction = index % 2 ? -1 : 1;
        const phase = index * 0.37 + (direction * elapsed.current) / 21000;
        const cycle = Math.floor(phase);
        const palette = toneIndices.current[index];
        let firstWord = -(cycle + 1) * words.length;
        let distance = (phase - cycle - 1) * period;
        let i = 1;
        for (let j = 0; ; j = (j + 1) % glyphs.length) {
          const { char, width, word } = glyphs[j];
          const mid = distance + width / 2;
          const key = (firstWord + word) % palette.length;
          distance += width;
          if (j === glyphs.length - 1) firstWord += words.length;
          if (mid < 0 || char === ' ') continue;
          while (i < points.length && points[i].length <= mid) i++;
          if (i === points.length) break;
          const a = points[i - 1],
            b = points[i];
          const t = (mid - a.length) / (b.length - a.length);
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (b.y - a.y) * t;
          if (x < -cell || x > canvas.width + cell || y < -cell || y > canvas.height + cell) continue;
          const tx = a.tx + (b.tx - a.tx) * t;
          const ty = a.ty + (b.ty - a.ty) * t;
          const norm = Math.sqrt(tx * tx + ty * ty) || 1;
          const layer = layers[palette[(key + palette.length) % palette.length]];
          const letter = (layer.letters[layer.count] ??= { char, x, y, cos: 0, sin: 0 });
          layer.count++;
          letter.char = char;
          letter.x = x;
          letter.y = y;
          letter.cos = tx / norm;
          letter.sin = ty / norm;
        }
      });
      // Paint brighter words last, reusing the glyph buffers on each frame.
      for (const layer of layers) {
        c.fillStyle = layer.color;
        for (let i = 0; i < layer.count; i++) {
          const { char, x, y, cos, sin } = layer.letters[i];
          c.setTransform(cos, sin, -sin, cos, x, y);
          c.fillText(char, 0, cell * 0.36);
        }
      }
    }

    function resize() {
      if (disposed || !visible) return;
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      const ratio = Math.min(1.5, devicePixelRatio, Math.sqrt(900000 / (w * h)));
      const width = Math.round(w * ratio),
        height = Math.round(h * ratio);
      if (period && canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      const sx = width / 1440,
        sy = height / 960;
      paths = tracks.map((path) => sample(path, sx, sy));
      cell = Math.min(sx * 139, sy * 124, Math.sqrt(sx * sy) * 105);
      ctx!.font = '700 ' + cell + 'px AlgaCondensed, sans-serif';
      ctx!.textAlign = 'center';
      glyphs = words.flatMap((label, word) =>
        Array.from(label + ' • ', (char) => ({
          char,
          width: ctx!.measureText(char).width,
          word,
        })),
      );
      period = glyphs.reduce((sum, g) => sum + g.width, 0);
      if (period) draw(ctx!);
    }

    function animate(now: number) {
      if (last) elapsed.current += Math.min(34, now - last);
      last = now;
      if (period) draw(ctx!);
      frame = requestAnimationFrame(animate);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !paused && !reduced.matches && !document.hidden)
        frame = requestAnimationFrame(animate);
    }
    const observer = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      resize();
      sync();
    });
    const sizing = new ResizeObserver(resize);
    observer.observe(canvas);
    sizing.observe(canvas);
    document.fonts.load('700 100px AlgaCondensed').then(() => {
      period = 0;
      resize();
    });
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      sizing.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
    };
  }, [paused, text]);
  return <canvas aria-hidden="true" className={styles.waves} ref={ref} />;
}
