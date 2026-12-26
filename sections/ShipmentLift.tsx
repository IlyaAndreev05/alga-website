import { useEffect, useRef } from 'react';
import s from './S17.module.css';

// Боковой погрузчик из «Транспорт», 2.2. Все координаты в системе мачты.
function ramp(p: number, start: number, end: number) {
  const x = Math.max(0, Math.min(1, (p - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

function position(p: number) {
  const pick = ramp(p, 0.213, 0.308) - ramp(p, 0.71, 0.805);
  const load = -76 * (ramp(p, 0.35, 0.495) - ramp(p, 0.51, 0.655));
  return {
    load,
    drive: load + 158 * (1 - ramp(p, 0, 0.19) + ramp(p, 0.824, 1)),
    clearance: 1 - ramp(p, 0.19, 0.213) + ramp(p, 0.805, 0.824),
    height: 44 * pick,
    tilt: 5 * (ramp(p, 0.305, 0.35) - ramp(p, 0.655, 0.706)),
  };
}

function scene(svg: SVGSVGElement) {
  const parts = new Map(
    Array.from(svg.querySelectorAll('[data-part]'), (node) => [node.getAttribute('data-part'), node]),
  );
  const transform = (part: string, value: string) => parts.get(part)!.setAttribute('transform', value);
  const pulses = svg.closest('figure')!.querySelectorAll('[data-pulse]');
  return (p: number) => {
    const { drive, load, height, tilt, clearance } = position(p);
    const pressure = ramp(height, 0, 10);
    const sway = Math.tanh((position(p + 0.002).drive - position(p - 0.002).drive) / 2.8);
    transform('vehicle', `translate(${100 + drive} 0)`);
    transform('superstructure', `rotate(${-0.37 * pressure} 309 184)`);
    transform('mast-tilt', `rotate(${tilt} 113 190)`);
    transform('carriage', `translate(0 ${1.6 * clearance - height})`);
    parts.get('piston')!.setAttribute('d', 'M114 166V' + (120 - height));
    // После касания пола груз остаётся на месте, пока вилы выходят из палеты.
    transform(
      'cargo',
      `translate(${load} 0) rotate(${-0.37 * pressure} 409 184) rotate(${tilt} 213 190) translate(0 ${-height})`,
    );
    transform('cargoShadow', `translate(${load} 0) scale(1 ${1 - pressure * 0.35})`);
    transform('front-wheel', `rotate(${((drive / 35) * 180) / Math.PI} 149 177)`);
    transform('rear-wheel', `rotate(${((drive / 28) * 180) / Math.PI} 309 184)`);
    transform('driver-head-sway', `rotate(${3 * sway + 2 * pressure} 235 83)`);
    transform('driver-torso', `rotate(${1.7 * sway} 238 124)`);
    parts
      .get('driver-arm')!
      .setAttribute('d', `M${226 + 0.9 * sway} 94L213 ${104 + 0.8 * sway}L194 108`);
    parts.get('driver-sleeve')!.setAttribute('d', `M${226 + 0.9 * sway} 94L220 100`);
    pulses.forEach((path) =>
      path.setAttribute('stroke-dashoffset', String(0.04 - 1.08 * ramp(p, 0.37, 0.91))),
    );
  };
}

export default function ShipmentLift({ allocation }: { allocation: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const play = useRef<(() => void) | null>(null);
  useEffect(() => {
    const svg = ref.current!;
    const paint = scene(svg);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const duration = 4200;
    let elapsed = 0;
    let last = 0;
    let visible = false;
    let frame = 0;
    function step(time: number) {
      if (last) elapsed += Math.min(time - last, 64);
      last = time;
      paint(Math.min(1, elapsed / duration));
      frame = elapsed < duration ? requestAnimationFrame(step) : 0;
    }
    function sync() {
      cancelAnimationFrame(frame);
      frame = last = 0;
      if (reduced.matches) {
        elapsed = duration;
        paint(1);
      } else if (visible && !document.hidden && elapsed < duration) {
        frame = requestAnimationFrame(step);
      }
    }
    play.current = () => {
      if (elapsed < duration) return;
      elapsed = 0;
      sync();
    };
    paint(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.25;
        sync();
      },
      { threshold: 0.25 },
    );
    observer.observe(svg);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      play.current = null;
    };
  }, []);
  useEffect(() => {
    if (allocation) play.current?.();
  }, [allocation]);

  return (
    <svg ref={ref} className={s.lift} viewBox="-58 0 680 232" aria-hidden="true" fill="none">
      <path d="M-45 213H610" stroke="var(--line)" strokeWidth="2" />
      <g transform="translate(0 213)">
        <ellipse data-part="cargoShadow" cx="114" rx="86" ry="6" fill="var(--ink)" opacity=".16" />
      </g>
      <defs>
        <linearGradient
          id="shipment-lift-orange"
          x1="0"
          x2="0"
          y1="0"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop stopColor="var(--paint)" />
          <stop offset=".49" stopColor="var(--orange)" />
          <stop offset="1" stopColor="var(--rust)" />
        </linearGradient>
        <linearGradient
          id="shipment-lift-panel"
          x1="0"
          x2=".15"
          y1="0"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop stopColor="var(--paint)" />
          <stop offset="1" stopColor="var(--orange)" />
        </linearGradient>
        <linearGradient id="shipment-lift-steel">
          <stop stopColor="var(--rim)" />
          <stop offset=".36" stopColor="var(--muted)" />
          <stop offset=".61" stopColor="var(--steel)" />
          <stop offset="1" stopColor="var(--rim)" />
        </linearGradient>
        <radialGradient id="shipment-lift-tire" cx=".35" cy=".35" r=".72">
          <stop stopColor="var(--steel)" />
          <stop offset=".7" stopColor="var(--rim)" />
          <stop offset="1" stopColor="var(--ink)" />
        </radialGradient>
        <linearGradient id="shipment-driver-skin" x2=".3" y2="1">
          <stop stopColor="var(--tape)" />
          <stop offset="1" stopColor="var(--cardboard)" />
        </linearGradient>
        <mask
          style={{ maskType: 'luminance' }}
          id="shipment-wheel-clearance"
          maskUnits="userSpaceOnUse"
          x="100"
          y="0"
          width="270"
          height="230"
        >
          <rect x="100" width="270" height="230" fill="var(--paper)" />
          <circle cx="149" cy="185" r="40" fill="var(--ink)" />
          <circle cx="309" cy="192" r="33" fill="var(--ink)" />
        </mask>
      </defs>

      <g data-part="vehicle" transform="translate(258 0)">
        <ellipse cx="184" cy="213.5" rx="174" ry="5.5" fill="var(--ink)" fillOpacity=".17" />

        <g data-part="superstructure">
          <g transform="translate(0 -8)">
            <path
              d="M142 158q7-43 21-74c13-28 25-41 48-43l59-4c5-.4 8 2 9 7 6 22 9 49 9 75h-12c0-26-3-50-8-72l-56 4c-20 1-30 14-40 36-10 22-18 49-21 73Z"
              fill="url(#shipment-lift-steel)"
              stroke="var(--rim)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M147 147c10-46 27-102 62-104l64-4M275 52c4 19 6 41 6 61"
              stroke="var(--glint)"
              strokeOpacity=".67"
              strokeWidth="1.15"
            />
            <path d="M154 94h9l-3 9h-8Z" fill="var(--steel)" stroke="var(--rim)" strokeWidth="1.2" />
            <path d="M155 96h5l-1 4h-5Z" fill="var(--tape)" />
            <path d="M177 78h5v19h-5z" fill="var(--steel)" stroke="var(--rim)" strokeWidth="1.1" />
            <path
              d="M145 149h51l12-10h41l13 51H149Z"
              fill="var(--steel)"
              stroke="var(--rim)"
              strokeWidth="1.5"
            />
            <path d="M147 161h64l-7 11h-54" stroke="var(--muted)" strokeWidth="1.2" />
            <path
              d="M166 151l8 -16 8 4 -5 12Z"
              fill="var(--steel)"
              stroke="var(--rim)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M171 143L194 109"
              fill="none"
              stroke="var(--rim)"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path d="M172 141L194 109" stroke="var(--glint)" strokeWidth="2" strokeLinecap="round" />
            <ellipse
              cx="194"
              cy="108"
              rx="13"
              ry="4.4"
              transform="rotate(26 194 108)"
              fill="none"
              stroke="var(--rim)"
              strokeWidth="2.9"
            />
            <path
              d="M185 104L194 108l7 -1"
              stroke="var(--muted)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="194" cy="108" r="2.4" fill="var(--steel)" />
            <path
              d="M215 138v-9h29l8 9v9h-36m30-17c8-8 12-17 13-27l6 1c2 14-1 26-9 37"
              fill="var(--muted)"
              stroke="var(--rim)"
              strokeWidth="1.5"
            />
            <path
              d="M215 123c5-3 23-3 29 0 3 2 4 6 2 8h-30c-4-1-4-6-1-8Zm26-5c8-5 12-12 15-24 2-4 6-4 8 0 3 12-2 26-10 32l-11-3Z"
              fill="var(--muted)"
              stroke="var(--steel)"
              strokeWidth="1.6"
            />
            <path
              d="M249 113c6-4 9-11 11-17m-42 28 22 1"
              stroke="var(--wood)"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <g>
              <path
                d="M238 121Q226 117 211 125L193 128L181 150"
                fill="none"
                stroke="var(--steel)"
                strokeWidth="15"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M237 124L211 132L190 151"
                fill="none"
                stroke="var(--steel)"
                strokeWidth="16"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M177 145L190 147L189 153H171Q167 150 177 145Z M186 148L197 150L196 155H178Q175 152 186 148Z"
                fill="var(--steel)"
              />
              <g data-part="driver-torso">
                <g data-part="driver-head-sway">
                  <g transform="translate(230 93) scale(.48)">
                    <g>
                      <path
                        d="M-3 -39Q5 -36 20 -43L18 -20Q17 -17 23 -15Q10 -12 -3 -20L2 -28Z"
                        fill="url(#shipment-driver-skin)"
                        stroke="var(--wood)"
                        strokeWidth=".7"
                      />
                      <path
                        d="M-22 -83Q-37 -72 -38 -57L-44 -50Q-46 -47 -38 -45L-36 -34Q-30 -25 -11 -25Q8 -26 22 -40L26 -73Z"
                        fill="url(#shipment-driver-skin)"
                        stroke="var(--wood)"
                        strokeWidth="1"
                      />
                      <path d="M-8 -79H26L25 -56Q20 -39 11 -43L4 -57L-3 -57Z" fill="var(--rim)" />
                      <path
                        d="M8 -63Q16 -67 18 -59Q20 -51 14 -47Q8 -44 6 -51L6 -57Q6 -61 8 -63Z"
                        fill="url(#shipment-driver-skin)"
                        stroke="var(--wood)"
                        strokeWidth="1"
                      />
                      <path
                        d="M10 -59Q15 -61 15 -56Q15 -52 11 -52"
                        fill="none"
                        stroke="var(--wood)"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                      <path d="M-39 -78Q-28 -108 7 -99Q29 -94 29 -76H-58V-80Z" fill="var(--orange)" />
                      <circle cx="-29" cy="-61" r="2" fill="var(--rim)" />
                      <path
                        d="M-35 -39Q-26 -34 -19 -42"
                        fill="none"
                        stroke="var(--wood)"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </g>
                  </g>
                </g>
                <path d="M223 83Q236 78 244 91L250 121L229 127L218 107Z" fill="var(--steel)" />
                <path d="M231 84L238 85L245 121L236 124L225 88Z" fill="var(--orange)" />
                <path d="M225 113L247 111" stroke="var(--tape)" strokeWidth="3" />
              </g>
              <path
                data-part="driver-arm"
                d="M226 94L213 104L194 108"
                fill="none"
                stroke="url(#shipment-driver-skin)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                data-part="driver-sleeve"
                d="M226 94L220 100"
                fill="none"
                stroke="var(--steel)"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <ellipse
                cx="194"
                cy="108"
                rx="4.3"
                ry="3.3"
                fill="var(--cardboard)"
                stroke="var(--wood)"
                strokeWidth=".6"
              />
            </g>
            <g fill="var(--wood)">
              <path d="M109 185A40 40 0 0 1 189 185V202H109Z" />
              <path d="M276 192A33 33 0 0 1 342 192V204H276Z" />
            </g>
            <g mask="url(#shipment-wheel-clearance)">
              <path
                d="M151 147c19 0 39 15 48 30h16c6 0 11-4 13-9l10-25c3-8 12-11 30-12l7-21c16-5 44-4 59 3 9 5 14 12 15 20l-5 8 3 12 1 36c0 12-7 15-17 15H154l-17-12 4-35Z"
                fill="url(#shipment-lift-orange)"
                stroke="var(--rust)"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M273 130c18-1 53-2 74 7l-4 9h-74l-14 9-17 32h-31l-17-21"
                fill="url(#shipment-lift-panel)"
              />
              <path
                d="M280 111c16-3 47-2 62 12M266 144l51 1M201 193h67"
                stroke="var(--tape)"
                strokeOpacity=".75"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M240 160h65l12 7m-79-6-10 25h-32m99-71v36"
                stroke="var(--rust)"
                strokeOpacity=".72"
                strokeWidth="1"
              />
              <path d="M280 154h20" stroke="var(--rust)" strokeWidth="2" strokeLinecap="round" />
              <path d="M344 150h4v11h-4z" fill="var(--wood)" stroke="var(--paint)" strokeWidth=".8" />
            </g>
            <path
              d="M109 185A40 40 0 0 1 189 185M276 192A33 33 0 0 1 342 192"
              fill="none"
              stroke="var(--wood)"
              strokeWidth="1.6"
            />
          </g>

          <g data-part="mast-tilt">
            <g>
              <path
                d="M100 22h33v10h-8v143l-9 18H99Z"
                fill="url(#shipment-lift-steel)"
                stroke="var(--rim)"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path d="M100 24h29m-19 9v146m10-145v120" stroke="var(--glint)" strokeWidth="1.1" />
              <path d="M117 37v111" stroke="var(--ink)" strokeWidth="2.3" strokeDasharray="2.8 2" />
              <path
                d="M125 49h7v19h-7Zm0 23h7v13h-7Z"
                fill="var(--steel)"
                stroke="var(--rim)"
                strokeWidth="1.3"
              />
              <path d="M128 54v9m0 12v6" stroke="var(--glint)" strokeWidth="1.2" />
              <path
                d="m124 140 21 9 4 13-23-8Z"
                fill="var(--muted)"
                stroke="var(--rim)"
                strokeWidth="1.4"
              />
              <circle cx="128" cy="145" r="2" fill="var(--line)" />
            </g>
            <path data-part="piston" stroke="var(--line)" strokeWidth="3.3" />
            <g data-part="carriage">
              <path
                d="M92 109h17v18H92Zm1 32h14v22H93Z"
                fill="var(--muted)"
                stroke="var(--steel)"
                strokeWidth="1.1"
              />
              <path d="M101 112h6m-6 32h5" stroke="var(--glint)" strokeWidth="1" />
              <path
                d="M87 102h10v86H87Z"
                fill="url(#shipment-lift-steel)"
                stroke="var(--rim)"
                strokeWidth="1.5"
              />
              <path d="M83 146h12v48H83Z" fill="var(--steel)" stroke="var(--rim)" strokeWidth="1.2" />
              <path d="M89 107v31m3 13v37" stroke="var(--glint)" strokeWidth="1.1" opacity=".8" />
              <circle cx="88.5" cy="158" r="2.3" fill="var(--line)" stroke="var(--steel)" />
              <g transform="translate(0 8)">
                <path
                  d="M-59 190H85V195H-45L-59 193Z"
                  fill="var(--muted)"
                  stroke="var(--rim)"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                <path
                  d="M84 175H93V198H-43L-60 195V192L84 192Z"
                  fill="var(--steel)"
                  stroke="var(--rim)"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M-42 194H87V179"
                  fill="none"
                  stroke="var(--glint)"
                  strokeWidth="1.15"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          </g>
        </g>

        <g transform="translate(149 212)">
          <g>
            <g transform="translate(-149 -212)">
              <g data-part="front-wheel">
                <circle
                  cx="149"
                  cy="177"
                  r="35"
                  fill="url(#shipment-lift-tire)"
                  stroke="var(--rim)"
                  strokeWidth="1.2"
                />
                <circle
                  cx="149"
                  cy="177"
                  r="27"
                  stroke="var(--muted)"
                  strokeOpacity=".66"
                  strokeWidth="1.8"
                />
                <circle
                  cx="149"
                  cy="177"
                  r="20"
                  fill="var(--steel)"
                  stroke="var(--ink)"
                  strokeWidth="2.2"
                />
                <circle
                  cx="149"
                  cy="177"
                  r="13"
                  fill="var(--muted)"
                  stroke="var(--steel)"
                  strokeWidth="1.3"
                />
                <path
                  d="M149 168h.01m8 4h.01m0 10h.01m-8 4h.01m-8-4h.01m0-10h.01"
                  stroke="var(--wood)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle
                  cx="149"
                  cy="177"
                  r="3.7"
                  fill="var(--rim)"
                  stroke="var(--muted)"
                  strokeWidth=".8"
                />
                <path
                  d="M128 148l5 4m40 46 3 2m-56-24h4m49-20 3-4"
                  stroke="var(--muted)"
                  strokeOpacity=".45"
                  strokeWidth="1.3"
                />
              </g>
            </g>
          </g>
        </g>
        <g data-part="rear-wheel">
          <circle
            cx="309"
            cy="184"
            r="28"
            fill="url(#shipment-lift-tire)"
            stroke="var(--rim)"
            strokeWidth="1.3"
          />
          <circle
            cx="309"
            cy="184"
            r="22.5"
            stroke="var(--muted)"
            strokeOpacity=".7"
            strokeWidth="1.8"
          />
          <circle cx="309" cy="184" r="16" fill="var(--steel)" stroke="var(--ink)" strokeWidth="2" />
          <circle
            cx="309"
            cy="184"
            r="10.9"
            fill="var(--muted)"
            stroke="var(--steel)"
            strokeWidth="1.1"
          />
          <path
            d="M309 176h.01m6.8 4h.01m0 8h.01m-6.8 4h.01m-6.8-4h.01m0-8h.01"
            stroke="var(--wood)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="309" cy="184" r="3.1" fill="var(--steel)" />
        </g>
      </g>
      <g data-part="cargo">
        <g transform="translate(42 212) scale(.6)">
          <g stroke="var(--wood)" strokeWidth=".8" strokeLinejoin="round">
            <rect x="0" y="-29" width="240" height="5" rx=".4" fill="var(--cardboard)" />
            <path d="M2 -27.7H238" stroke="var(--tape)" />
            <rect x="0" y="-24" width="30" height="19" fill="var(--wood)" />
            <rect x="105" y="-24" width="30" height="19" fill="var(--wood)" />
            <rect x="210" y="-24" width="30" height="19" fill="var(--wood)" />
            <path d="M3 -22h24m81 0h24m81 0h24" stroke="var(--cardboard)" />
            <rect x="0" y="-5" width="240" height="5" rx=".3" fill="var(--cardboard)" />
            <path d="M2 -3.8H238" stroke="var(--tape)" />
            <g fill="var(--wood)" stroke="none">
              <circle cx="5" cy="-20" r=".8" />
              <circle cx="25" cy="-20" r=".8" />
              <circle cx="110" cy="-20" r=".8" />
              <circle cx="130" cy="-20" r=".8" />
              <circle cx="215" cy="-20" r=".8" />
              <circle cx="235" cy="-20" r=".8" />
            </g>
          </g>
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`translate(${120 * (i % 2)} ${-93 - 64 * Math.floor(i / 2)})`}>
              <rect
                x=".65"
                y=".65"
                width="118.7"
                height="62.7"
                rx="2"
                fill="var(--cardboard)"
                stroke="var(--wood)"
                strokeWidth="1.25"
              />
              <path
                d="M2 3H118M51 2h18v18H51Z"
                stroke="var(--tape)"
                strokeWidth="2"
                fill="var(--tape)"
              />
              <path
                d="M100 56V46m-3 3 3-3 3 3m6 7V46m-3 3 3-3 3 3m-16 10h19"
                stroke="var(--wood)"
                strokeWidth="1.4"
              />
              {[0, 3, 4].includes(i) && (
                <g transform="translate(6 38)">
                  <rect width="33" height="21" fill="var(--milk)" rx="1" />
                  <path
                    d="M3 4H17M3 7H10M4 10v9m3-9v9m4-9v9m2-9v9m4-9v9m5-9v9m3-9v9m4-9v9"
                    stroke="var(--ink)"
                    strokeWidth="1.5"
                  />
                  <rect x="22" y="2" width="8" height="6" fill="var(--orange)" />
                </g>
              )}
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
