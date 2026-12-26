// Timeline units are stages. The scene holds briefly at each stop while the load moves.
function ramp(value: number, from: number, to: number) {
  const x = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return x * x * (3 - 2 * x);
}

export function paintJourney(svg: SVGSVGElement, last: number) {
  const parts = new Map(
    Array.from(svg.querySelectorAll<SVGElement>('[data-move]'), (node) => [node.dataset.move, node]),
  );
  function translate(name: string, x: number, y = 0) {
    parts.get(name)?.setAttribute('transform', `translate(${x} ${y})`);
  }
  return (stage: number) => {
    const camera = Math.max(0, Math.min(last, stage));
    const whole = Math.floor(camera);
    const pan = whole + ramp(camera - whole, 0.22, 0.78);
    translate('world', -800 * pan);
    translate('horizon', -115 * pan);
    translate('road', -800 * pan);
    const distance = 175 * ramp(stage, -0.4, 0.35);
    translate('arrival', distance - 85);
    for (const name of ['wheel1', 'wheel2', 'wheel3'])
      parts.get(name)?.setAttribute('transform', `rotate(${(distance * 180) / (32 * Math.PI)})`);
    parts.get('signature')?.setAttribute('stroke-dashoffset', String(1 - ramp(stage, 0.7, 1.08)));
    // Forks approach the pallet at floor level, pick it up, carry it, then raise it.
    const approach = ramp(stage, 1.65, 1.91);
    const pick = ramp(stage, 1.92, 2.1);
    const drive = ramp(stage, 2.14, 2.86);
    const lift = ramp(stage, 2.79, 3.09);
    const x = 800 * drive;
    const y = -18 * pick - 135 * lift;
    translate('lift', x + 100 * (1 - approach));
    translate('forks', 0, y);
    translate('pallet', x, y);
    parts.get('piston')?.setAttribute('y2', String(302 + y));
    translate('parcel', 140 * ramp(stage, 3.64, 4.27) - 72);
    translate('stamp', 0, 40 * (ramp(stage, 3.8, 3.96) - ramp(stage, 4.04, 4.15)));
    translate('delivery', 195 * ramp(stage, 4.6, 5.25) - 90);
    parts.get('approved')?.setAttribute('stroke-dashoffset', String(1 - ramp(stage, 5.7, 6.08)));
  };
}
