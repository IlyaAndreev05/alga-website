// The belt delivers one parcel every 1.65 seconds. Only the leading parcel can
// enter the reader. Previous parcels continue along their own outgoing lanes.
export function mountLogisticsGraph(board: HTMLElement, copy: { pause: string; resume: string }) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const play = board.querySelector<HTMLButtonElement>('[data-play]')!;
  const scanner = board.querySelector<SVGElement>('[data-scan]')!;
  const lanes = Array.from(board.querySelectorAll<SVGPathElement>('[data-route]'), (path) => ({
    path,
    length: path.getTotalLength(),
    target: board.querySelector<SVGElement>(`[data-market="${path.dataset.route}"]`)!,
    parcel: board.querySelector<SVGElement>(`[data-parcel="${path.dataset.route}"]`)!,
  }));
  const interval = 1650;
  let elapsed = 650;
  let frame = 0;
  let last = 0;
  let paused = false;
  let visible = false;

  function tick(now: number) {
    if (last) elapsed += Math.min(now - last, 80);
    last = now;
    let scanning = false;
    lanes.forEach(({ path, length, target, parcel }, index) => {
      const time = (elapsed / interval + lanes.length - index) % lanes.length;
      const progress = Math.min(1, time / 2.35);
      const point = path.getPointAtLength(progress * (length - 27));
      const size = Math.max(0, Math.min(1, time * 6, (2.75 - time) * 5));
      parcel.setAttribute('transform', `translate(${point.x} ${point.y}) scale(${size})`);
      if (point.x > 146 && point.x < 208) scanning = true;
      target.toggleAttribute('data-received', time >= 2.15 && time < 3.12);
    });
    scanner.setAttribute('opacity', scanning ? '1' : '0.16');
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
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
