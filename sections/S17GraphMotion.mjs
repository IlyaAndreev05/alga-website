// Also embedded in the offline WMS mockup; tests keep the two copies in sync.
/**
 * @param {HTMLElement} board
 * @param {{ pause: string, resume: string }} copy
 */
export function mountLogisticsGraph(board, copy) {
  if (!('IntersectionObserver' in window)) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const graph = /** @type {SVGSVGElement} */ (board.querySelector('svg'));
  const client = /** @type {SVGPathElement} */ (graph.querySelector('[data-incoming]'));
  const van = /** @type {SVGElement} */ (graph.querySelector('[data-van]'));
  const boxes = graph.querySelectorAll('[data-box]');
  const cargo = graph.querySelectorAll('[data-cargo]');
  const controls = /** @type {HTMLElement} */ (board.querySelector('[data-controls]'));
  const play = /** @type {HTMLButtonElement} */ (controls.querySelector('[data-play]'));
  const ids = /** @type {const} */ (['ozon', 'wb', 'market']);
  // The fourth, generic branch is static; the van still visits the three named marketplaces.
  const targets = ids.map((id) => {
    const path = /** @type {SVGPathElement} */ (graph.querySelector(`[data-route="${id}"]`));
    const card = /** @type {SVGElement} */ (graph.querySelector(`[data-market="${id}"]`));
    return { id, path, length: path.getTotalLength(), card };
  });
  const receive = 2700,
    approach = 3500,
    loading = 4950,
    departure = 7100,
    travel = 2380,
    cycle = 10250;
  const clientLength = client.getTotalLength();
  /** @param {number} n */
  const clamp = (n) => Math.min(1, Math.max(0, n));
  /** @param {number} n */
  const ease = (n) => n * n * (3 - 2 * n);
  /** @param {number} a @param {number} b @param {number} p */
  const mix = (a, b, p) => a + (b - a) * p;
  /** @param {Element} node @param {number} x @param {number} y */
  const position = (node, x, y, extra = '') =>
    node.setAttribute('transform', `translate(${x} ${y})${extra}`);
  let elapsed = 0;
  let frame = 0;
  /** @type {number | null} */
  let last = null;
  let visible = false;
  let paused = false;
  /** @type {typeof targets[number] | null} */
  let active = null;

  /** @param {typeof targets[number] | null} target */
  function select(target) {
    if (target === active) return;
    if (active) {
      active.path.removeAttribute('data-active');
      active.card.removeAttribute('data-active');
    }
    active = target;
    if (target) {
      target.path.setAttribute('data-active', '');
      target.card.setAttribute('data-active', '');
      board.dataset.target = target.id;
    } else {
      delete board.dataset.target;
    }
  }

  function draw() {
    const t = elapsed % cycle;
    const target = targets[Math.floor(elapsed / cycle)];
    const step =
      t >= departure
        ? 'dispatch'
        : t >= loading
          ? 'load'
          : t >= approach
            ? 'approach'
            : t >= receive
              ? 'stock'
              : 'receive';
    if (board.dataset.phase !== step) {
      board.dataset.phase = step;
    }
    select(t >= departure ? target : null);

    boxes.forEach((box, i) => {
      const x = 156 + i * 24;
      const incoming = t - i * 455;
      const load = clamp((t - loading - i * 470) / 735);
      box.setAttribute('opacity', String(incoming <= 0 || load === 1 ? 0 : clamp(incoming / 150)));
      cargo[i].setAttribute('opacity', load === 1 ? '1' : '0');
      if (incoming < 690) {
        const point = client.getPointAtLength(clamp(incoming / 690) * clientLength);
        position(box, point.x, point.y);
      } else if (incoming < 1660) {
        const p = (incoming - 690) / 970;
        // Steer around the warehouse label into the corresponding rack slot.
        const bx = p < 0.55 ? mix(180, 122, ease(p / 0.55)) : mix(122, x, ease((p - 0.55) / 0.45));
        const by = p < 0.35 ? mix(111, 115, p / 0.35) : mix(115, 157, ease((p - 0.35) / 0.65));
        position(box, bx, by);
      } else {
        const p = ease(load);
        position(box, mix(x, 180, p), mix(157, 199 + i * 6.5, p), ` scale(${mix(1, 0.57, p)})`);
      }
    });

    let x = 180,
      y = 211,
      angle = 0,
      opacity = 1;
    if (t < approach) opacity = 0;
    else if (t < loading) {
      // Yard movement is outside the cargo edges; no reverse route is drawn.
      const p = ease(clamp((t - approach) / 1250));
      x = mix(377, 180, p);
      y = mix(208, 211, p);
      angle = 90 * (1 - ease(clamp((p - 0.71) / 0.29)));
    } else if (t >= departure) {
      const offset = t - departure;
      if (offset < 450) {
        const start = target.path.getPointAtLength(0);
        const p = ease(offset / 450);
        x = mix(x, start.x, p);
        y = mix(y, start.y, p);
      } else {
        const distance = ease(clamp((offset - 450) / (travel - 450))) * (target.length - 19);
        const point = target.path.getPointAtLength(distance);
        const before = target.path.getPointAtLength(Math.max(0, distance - 1));
        const after = target.path.getPointAtLength(distance + 1);
        x = point.x;
        y = point.y;
        angle = (Math.atan2(before.x - after.x, after.y - before.y) * 180) / Math.PI;
        opacity = 1 - ease(clamp((offset - travel) / 400));
      }
    }
    position(van, x, y, ` rotate(${angle})`);
    van.setAttribute('opacity', String(opacity));
  }

  const canRun = () => visible && !paused && !reduced.matches && !document.hidden;

  /** @param {number} now */
  function tick(now) {
    frame = 0;
    if (!canRun()) return;
    if (last !== null)
      elapsed = (elapsed + Math.min(64, Math.max(0, now - last))) % (cycle * targets.length);
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function stopClock() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = null;
  }

  function syncClock() {
    if (!canRun()) stopClock();
    else if (!frame) {
      if (!board.hasAttribute('data-run')) {
        draw();
        board.dataset.run = '';
      }
      frame = requestAnimationFrame(tick);
    }
  }

  function clearScene() {
    delete board.dataset.run;
    delete board.dataset.phase;
    select(null);
  }

  function syncPreference() {
    controls.hidden = reduced.matches;
    if (reduced.matches) {
      elapsed = 0;
      clearScene();
    }
    syncClock();
  }

  function toggle() {
    if (reduced.matches) return;
    paused = !paused;
    play.toggleAttribute('data-paused', paused);
    play.setAttribute('aria-label', paused ? copy.resume : copy.pause);
    syncClock();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncClock();
  });
  observer.observe(graph);
  play.addEventListener('click', toggle);
  document.addEventListener('visibilitychange', syncClock);
  reduced.addEventListener('change', syncPreference);
  syncPreference();

  return () => {
    observer.disconnect();
    play.removeEventListener('click', toggle);
    document.removeEventListener('visibilitychange', syncClock);
    reduced.removeEventListener('change', syncPreference);
    stopClock();
    clearScene();
    controls.hidden = true;
    play.removeAttribute('data-paused');
    play.setAttribute('aria-label', copy.pause);
  };
}
