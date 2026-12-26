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
    const inside = ramp(stage, 3.03, 3.55) - ramp(stage, 5.4, 5.88);
    for (const layer of ['indoor', 'shelves', 'packing'])
      parts.get(layer)?.setAttribute('opacity', String(inside));
    parts.get('dispatch')?.setAttribute('opacity', String(1 - inside));
    translate('racks', -205 * pan);
    const distance = 175 * ramp(stage, -0.4, 0.35);
    translate('arrival', distance - 85);
    for (const name of ['wheel1', 'wheel2', 'wheel3'])
      parts.get(name)?.setAttribute('transform', `rotate(${(distance * 180) / (32 * Math.PI)})`);
    parts.get('signature')?.setAttribute('stroke-dashoffset', String(1 - ramp(stage, 0.7, 1.08)));
    translate('sync', 200 * ramp(stage, 1.65, 2.1));
    parts.get('connected')?.setAttribute('stroke-dashoffset', String(1 - ramp(stage, 1.95, 2.12)));
    // Forks approach the pallet at floor level, pick it up, carry it, then raise it.
    const approach = ramp(stage, 2.65, 2.91);
    const pick = ramp(stage, 2.92, 3.1);
    const drive = ramp(stage, 3.14, 3.86);
    const lift = ramp(stage, 3.79, 4.09);
    const x = 800 * drive;
    const y = -18 * pick - 135 * lift;
    translate('lift', x + 100 * (1 - approach));
    translate('forks', 0, y);
    translate('pallet', x, y);
    parts.get('piston')?.setAttribute('y2', String(302 + y));
    const shift = 140 * ramp(stage, 4.64, 5.27) - 72;
    translate('parcel', shift);
    const beam = parts.get('beam');
    beam?.setAttribute('d', `M449 149L${shift + 356} 242H${shift + 405}Z`);
    beam?.setAttribute('opacity', String(0.65 * (ramp(stage, 4.78, 4.9) - ramp(stage, 5.15, 5.23))));
    translate('delivery', 195 * ramp(stage, 5.6, 6.25) - 90);
    parts.get('approved')?.setAttribute('stroke-dashoffset', String(1 - ramp(stage, 6.7, 7.08)));
  };
}
