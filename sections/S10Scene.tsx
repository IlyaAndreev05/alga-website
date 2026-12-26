import { memo, type Ref } from 'react';
import s from './S10.module.css';

function Wheel() {
  return (
    <g>
      <circle r="32" fill="var(--ink)" />
      <circle r="20" fill="var(--paper)" />
      <circle r="7" fill="var(--art-rail)" />
      <path d="M0-15v3m0 24v3m-15-15h3m24 0h3" strokeWidth="5" />
    </g>
  );
}

// All characters, vehicles and equipment share the same 800 × 420 drawing scale.
function Face({ cap = false }: { cap?: boolean }) {
  return (
    <g fill="var(--art-cap-light)">
      <path d="M-22 8v28h36V10" />
      <path d="M-34-18Q-34-51 1-51T34-16V7Q29 36 2 32Q-23 27-27 8C-46 12-47-10-33-10Z" />
      <path d="M-32-8Q-45-49-15-52Q16-68 37-41L31-30Q10-24-9-33L-20-26L-21-9Z" fill="var(--ink)" />
      {cap && <path d="M-38-29Q-35-65 3-62Q30-59 35-33L54-30L52-24H-38Z" fill="var(--orange)" />}
      <path d="M-5-11v4m26-4v4M8-7l4 7H7" fill="none" />
      <path d="M-6 7Q5 13 19 6Q10 29-6 7Z" strokeWidth="2" fill="var(--paper)" />
    </g>
  );
}

export function Person({ staff = false }: { staff?: boolean }) {
  return (
    <g>
      <path
        d="M-66 128L-63 66Q-61 36-25 30H18Q52 32 59 66L67 128Z"
        fill={staff ? 'var(--orange)' : 'var(--paper)'}
      />
      <path d="M-28 33Q-2 68 19 32M-36 86v38M34 79v44" fill="none" />
      <Face cap={staff} />
    </g>
  );
}

export function Box({ marked = false }: { marked?: boolean }) {
  return (
    <g>
      <rect width="91" height="73" rx="3" fill="var(--cardboard)" />
      <path
        d="M34 0h23v26L45 20l-11 6Z"
        fill={marked ? 'var(--orange)' : 'var(--art-cap-light)'}
        stroke="none"
      />
      <rect x="12" y="38" width="38" height="23" rx="2" fill="var(--paper)" strokeWidth="2" />
      <path d="M18 44v11m6-11v11m5-11v11m8-11v11m6-11v11" strokeWidth="2" />
      <path d="M70 58V42m-5 5 5-6 5 6" fill="none" />
    </g>
  );
}

function Truck({ arrival = false }: { arrival?: boolean }) {
  return (
    <g>
      <rect x="12" y="256" width="505" height="48" rx="8" fill="var(--ink)" />
      <rect x="12" y="89" width="337" height="184" rx="9" fill="var(--paper)" />
      <path d="M24 99v164m313-164v164" stroke="var(--line)" />
      {!arrival && (
        <text
          x="54"
          y="207"
          stroke="none"
          fill="var(--ink)"
          fontSize="83"
          fontWeight="900"
          letterSpacing="-4"
        >
          АЛГА
        </text>
      )}
      <path d="M368 287V124Q368 109 384 109H460Q481 109 492 132L522 205V287Z" fill="var(--orange)" />
      <path d="M387 207V129H460Q470 129 477 148L499 207Z" fill="var(--night)" />
      <g transform="translate(433 176) scale(.66)">
        <Face cap={!arrival} />
      </g>
      <path d="M399 206Q433 177 467 206" fill="var(--paper)" />
      <path d="M391 224h22m70-39 6 18m-14-14 16-7" />
      <path d="M504 249h20v18h-20Z" fill="var(--art-gold)" />
      <rect x="471" y="278" width="62" height="18" rx="4" fill="var(--art-metal)" />
      {[66, 147, 430].map((x, i) => (
        <g key={x} transform={`translate(${x} 301)`}>
          <g data-move={arrival ? 'wheel' + (i + 1) : undefined}>
            <Wheel />
          </g>
        </g>
      ))}
    </g>
  );
}

function Papers({ final = false }: { final?: boolean }) {
  return (
    <g>
      <path d="M0 0H190L240 50V290H0Z" fill="var(--paper)" />
      <path d="M190 0V50H240" fill="var(--line)" />
      <text x="25" y="60" fontWeight="700" fontSize="28" fill="var(--ink)" stroke="none">
        {final ? 'АКТ' : 'ДОГОВОР'}
      </text>
      <path d="M26 92H204M26 116H161M26 140H196M26 164H141" stroke="var(--art-rail)" strokeWidth="7" />
      <path d="M25 248H202" strokeWidth="2" />
      {final ? (
        <g transform="translate(193 222)">
          <circle r="61" fill="var(--orange)" />
          <path
            data-move="approved"
            d="M-29 0L-8 22L33-24"
            strokeWidth="10"
            fill="none"
            pathLength="1"
            strokeDasharray="1"
          />
        </g>
      ) : (
        <path
          data-move="signature"
          d="M24 232Q112 95 63 244Q105 164 93 227Q127 196 130 225L187 210"
          pathLength="1"
          strokeDasharray="1"
          stroke="var(--accent-text)"
          strokeWidth="6"
          fill="none"
        />
      )}
    </g>
  );
}

function Warehouse() {
  return (
    <g transform="translate(2400)">
      <g transform="translate(-84 25)">
        <path d="M95 63H289V309H95Z" fill="var(--paper)" />
        <path d="M95 85H289M95 109H289M95 133H289" stroke="var(--line)" />
        <path d="M97 161H287V309H97Z" fill="var(--art-steel)" />
        <g transform="translate(195 211) scale(.8)">
          <Person />
        </g>
        <path d="M239 257L313 280" strokeWidth="21" stroke="var(--art-cap-light)" />
      </g>
      <g data-move="shelves" opacity="0" transform="translate(825 0)">
        <path d="M12 334V48H193V334M403 54V334M12 189H403" strokeWidth="13" fill="none" />
        <path d="M8 189H407M8 328H407" strokeWidth="9" stroke="var(--orange)" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${22 + (i % 2) * 82} ${i < 2 ? 117 : 254}) scale(.87)`}>
            <Box />
          </g>
        ))}
      </g>
      <g data-move="pallet">
        <g transform="translate(235 239)">
          <Box marked />
        </g>
        <g transform="translate(326 239)">
          <Box />
        </g>
        <g transform="translate(279 166)">
          <Box />
        </g>
        <path
          d="M226 312H422V322H226ZM232 322h20v11h-20ZM397 322h20v11h-20Z"
          fill="var(--art-kraft)"
          strokeWidth="2"
        />
      </g>
      <g data-move="lift">
        <path d="M451 312V76H468V312Z" fill="var(--art-steel)" />
        <line
          data-move="piston"
          x1="437"
          x2="437"
          y1="100"
          y2="302"
          strokeWidth="8"
          stroke="var(--art-rail)"
        />
        <g data-move="forks">
          <path d="M263 326H439V277" fill="none" strokeWidth="8" />
          <path d="M427 295h30v18h-30Z" fill="var(--orange)" />
        </g>
        <path d="M505 232L530 110H649V232" strokeWidth="10" fill="none" />
        <g transform="translate(589 177) scale(-.71 .71)">
          <Person staff />
        </g>
        <path d="M521 209L530 231m-20-20 27-9" strokeWidth="6" />
        <path d="M579 222L563 214 536 211" strokeWidth="14" stroke="var(--art-cap-light)" />
        <path d="M468 237H624L642 204H697Q714 204 714 223V298H475Z" fill="var(--orange)" />
        <path d="M649 226H697M649 239H697M649 252H697" />
        <g transform="translate(519 300)">
          <Wheel />
        </g>
        <g transform="translate(664 300)">
          <Wheel />
        </g>
      </g>
    </g>
  );
}

function Integration() {
  return (
    <g transform="translate(1600)">
      <rect x="90" y="46" width="620" height="271" rx="18" fill="var(--ink)" />
      <rect x="106" y="62" width="588" height="234" rx="6" fill="var(--paper)" />
      <path d="M42 307H758Q754 333 725 333H75Q46 333 42 307Z" fill="var(--art-metal)" />
      <path d="M320 310H480" strokeWidth="9" />
      <g transform="translate(217 159)">
        <circle r="55" fill="var(--art-desk)" />
        <circle cy="-12" r="18" fill="var(--paper)" />
        <path d="M-32 31Q0-13 32 31" fill="var(--paper)" />
      </g>
      <g transform="translate(537 123)">
        <Box marked />
      </g>
      <path d="M285 161H512" strokeDasharray="3 12" strokeWidth="6" />
      <g fontSize="27" fontWeight="700" fill="var(--ink)" stroke="none" textAnchor="middle">
        <text x="217" y="264">
          Кабинет
        </text>
        <text x="583" y="264">
          Склад
        </text>
        <text x="400" y="128">
          API
        </text>
      </g>
      <g data-move="sync">
        <path d="M297 150L310 161L297 172" stroke="var(--orange)" strokeWidth="10" />
      </g>
      <g transform="translate(400 237)">
        <circle r="28" fill="var(--orange)" />
        <path
          data-move="connected"
          strokeDasharray="1"
          pathLength="1"
          d="M-14 0L-3 10L15-9"
          strokeWidth="7"
        />
      </g>
    </g>
  );
}

function Interior() {
  return (
    <g data-move="indoor" opacity="0">
      <defs>
        <pattern id="s10-racks" width="286" height="134" patternUnits="userSpaceOnUse">
          <path d="M0 0H286V134H0Z" fill="var(--art-desk)" stroke="none" />
          <path d="M12 0V134" stroke="var(--art-steel)" strokeWidth="13" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${26 + i * 86} 53) scale(.91)`}>
              <Box />
            </g>
          ))}
          <path d="M11 124H298" strokeWidth="11" stroke="var(--orange)" />
        </pattern>
      </defs>
      <rect x="-5000" y="-1800" width="10000" height="2134" fill="var(--art-desk)" stroke="none" />
      <rect
        data-move="racks"
        x="-5000"
        y="-1800"
        width="12000"
        height="2134"
        fill="url(#s10-racks)"
        opacity=".32"
        stroke="none"
      />
      <path d="M-5000 333H5000V420H-5000Z" fill="var(--art-metal)" stroke="none" />
      <path d="M-5000 334H5000" stroke="var(--art-steel)" />
      <path d="M-5000 371H5000" strokeWidth="7" stroke="var(--art-gold)" />
    </g>
  );
}

export const JourneyScene = memo(function JourneyScene({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg
      ref={ref}
      className={s.scene}
      viewBox="0 0 800 420"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      stroke="var(--ink)"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <defs>
        <pattern id="s10-skyline" width="610" height="333" patternUnits="userSpaceOnUse">
          <path
            fill="var(--paper)"
            stroke="none"
            opacity=".53"
            d="M0 333V213H66V162H125V214H174V181H278V234H310V212H372V175H454V126H470V101H479V126H498V240H542V213H610V333Z"
          />
          <path
            stroke="var(--art-desk)"
            strokeWidth="9"
            strokeDasharray="1 18"
            d="M79 182h46m-46 17h46m62 1h80m-80 17h80m198-71h30m-30 17h30"
          />
        </pattern>
      </defs>
      <rect
        data-move="horizon"
        x="-10000"
        width="22000"
        height="333"
        fill="url(#s10-skyline)"
        stroke="none"
      />
      <circle cx="636" cy="111" r="80" fill="var(--paper)" stroke="none" />
      <path d="M-10000 333H10000V420H-10000Z" fill="var(--ink)" stroke="none" />
      <path
        data-move="road"
        d="M-10000 377H10000"
        stroke="var(--paper)"
        strokeDasharray="51 45"
        strokeWidth="6"
      />
      <Interior />
      <g data-move="world">
        <path
          d="M20 333V198H62V223H140V131L158 98L176 131V213H257V173H321V215H615V168H643V114L667 83L690 114V170H720V214H789V333"
          fill="var(--paper)"
          stroke="none"
        />
        <g data-move="arrival" transform="translate(0 0)">
          <g transform="translate(117 0)">
            <Truck arrival />
          </g>
        </g>
        <g transform="translate(553 20)">
          <path d="M0 0h185v67H40L17 89V67H0Z" fill="var(--orange)" />
          <path d="M24 24h91M24 43h65m40-10 11 11 22-24" strokeWidth="6" />
        </g>
        <g transform="translate(800)">
          <g transform="translate(178 158) scale(1.42)">
            <Person />
          </g>
          <g transform="translate(617 158) scale(-1.42 1.42)">
            <Person staff />
          </g>
          <path d="M64 265H730V334H64Z" fill="var(--cardboard)" />
          <path d="M235 229L321 264M557 225L481 263" stroke="var(--art-cap-light)" strokeWidth="36" />
          <g transform="translate(297 34) rotate(4 120 145)">
            <Papers />
          </g>
          <path d="M260 186L343 264" strokeWidth="12" />
          <circle cx="291" cy="222" r="17" fill="var(--art-cap-light)" />
        </g>
        <Integration />
        <Warehouse />
        <g data-move="packing" opacity="0" transform="translate(4000)">
          <path d="M343 145L375 151L414 115" strokeWidth="33" />
          <path d="M343 145L375 151L414 115" stroke="var(--art-cap-light)" strokeWidth="25" />
          <path
            d="M201 271L207 177Q210 136 251 132H304Q327 130 357 125L357 169L333 174L337 271Z"
            fill="var(--orange)"
          />
          <path d="M249 133Q270 172 307 133M236 184V269M333 174L314 171" />
          <g transform="translate(282 95) scale(1.18)">
            <Face cap />
          </g>
          <g transform="translate(430 87) rotate(32)">
            <path d="M-13 5H12L10 55H-8Z" fill="var(--art-steel)" />
            <rect x="-26" y="-25" width="77" height="36" rx="8" fill="var(--ink)" />
            <path d="M23 11H45" stroke="var(--orange)" strokeWidth="6" />
            <path
              d="M-20 43V26Q-20 15-12 15H8Q24 15 21 29L15 43Q13 49 1 50H-15"
              fill="var(--art-cap-light)"
            />
            <path d="M9 26H21M9 35H20" strokeWidth="2" />
          </g>
          <path d="M42 271H758V299H42ZM96 299v34M700 299v34" fill="var(--art-steel)" strokeWidth="6" />
          {Array.from({ length: 22 }, (_, i) => (
            <circle key={i} cx={64 + i * 32} cy="285" r="9" fill="var(--paper)" />
          ))}
          <g transform="translate(88 198)">
            <Box />
          </g>
          <g transform="translate(605 198)">
            <Box />
          </g>
          <g data-move="parcel">
            <g transform="translate(347 185) scale(1.18)">
              <Box marked />
            </g>
          </g>
          <path
            data-move="beam"
            d="M453 114L363 243H405Z"
            stroke="none"
            fill="var(--orange)"
            opacity=".64"
          />
        </g>
        <g data-move="dispatch" transform="translate(4800)">
          <path d="M392 333V85L587 22L782 85V333" fill="var(--paper)" />
          <path d="M430 333V153H748V333" fill="var(--art-steel)" />
          <path d="M434 174H744M434 194H744M434 214H744" stroke="var(--art-rail)" />
          <text
            x="587"
            y="121"
            textAnchor="middle"
            fill="var(--ink)"
            fontSize="33"
            stroke="none"
            fontWeight="800"
          >
            МАРКЕТПЛЕЙС
          </text>
          <g data-move="delivery">
            <g transform="translate(90 104) scale(.69)">
              <Truck />
            </g>
          </g>
        </g>
        <g transform="translate(5600)">
          <path d="M66 70H700V317H66Z" fill="var(--ink)" />
          <path d="M81 86H685V293H81Z" fill="var(--paper)" />
          <path d="M32 307H736Q727 337 707 337H61Q41 337 32 307Z" fill="var(--art-rail)" />
          <text x="121" y="164" fill="var(--ink)" stroke="none" fontWeight="800" fontSize="57">
            ЭДО
          </text>
          <path d="M128 209H274M128 239H222" strokeWidth="9" stroke="var(--art-metal)" />
          <g transform="translate(321 26) rotate(-5 120 145)">
            <Papers final />
          </g>
        </g>
      </g>
    </svg>
  );
});
