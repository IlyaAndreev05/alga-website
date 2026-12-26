export function mountLogisticsGraph(board: HTMLElement, copy: { pause: string; resume: string }) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const play = board.querySelector<HTMLButtonElement>('[data-play]')!;
  const truck = board.querySelector<SVGGElement>('[data-truck]')!;
  const initialPosition = truck.getAttribute('transform')!;
  const lanes = Array.from(board.querySelectorAll<SVGPathElement>('[data-route]'), (path) => ({
    path,
    length: path.getTotalLength(),
    target: board.querySelector<SVGElement>(`[data-market="${path.dataset.route}"]`)!,
  }));
  const interval = 3400;
  let elapsed = interval * 0.39;
  let frame = 0;
  let last = 0;
  let paused = false;
  let visible = false;

  function tick(now: number) {
    if (last) elapsed += Math.min(now - last, 80);
    last = now;
    const index = Math.floor(elapsed / interval) % lanes.length;
    const time = (elapsed % interval) / interval;
    const { path, length } = lanes[index];
    // Keep the cab just outside the loading bay. Ease in and brake before unloading.
    const progress = Math.min(1, time / 0.8);
    const distance = (length - 124) * progress * progress * (3 - 2 * progress);
    const point = path.getPointAtLength(distance);
    const ahead = path.getPointAtLength(distance + 6);
    const tilt = Math.atan2(ahead.y - point.y, ahead.x - point.x) * 12;
    truck.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${tilt})`);
    truck.setAttribute('opacity', String(Math.min(1, time * 14, (1 - time) * 14)));
    lanes.forEach(({ target }, lane) => {
      target.toggleAttribute('data-received', lane === index && progress === 1);
    });
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (reduced.matches) {
      truck.setAttribute('transform', initialPosition);
      truck.removeAttribute('opacity');
      lanes.forEach(({ target }) => target.removeAttribute('data-received'));
    }
    play.hidden = reduced.matches;
    play.setAttribute('aria-label', paused ? copy.resume : copy.pause);
    board.toggleAttribute('data-paused', paused);
    if (visible && !paused && !reduced.matches && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function toggle() {
    paused = !paused;
    sync();
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  intersection.observe(board);
  sync();
  play.addEventListener('click', toggle);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  return () => {
    cancelAnimationFrame(frame);
    intersection.disconnect();
    play.removeEventListener('click', toggle);
    reduced.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
  };
}
