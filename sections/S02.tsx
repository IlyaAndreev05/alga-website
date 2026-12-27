import { Accordion, Container, Heading, Section } from '@/components/ui/Primitives';
import { tariffGroups } from '@/lib/tariffGroups';
import { title, services, catalogLabel } from '@/config/content/S02';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import s from './S02.module.css';

function Box() {
  return (
    <g strokeLinejoin="round" stroke="var(--shade)" strokeWidth=".7">
      <path d="M0 19 46 0 100 19 54 39Z" fill="var(--top)" />
      <path d="M0 19 54 39V85L0 65Z" fill="var(--cardboard)" />
      <path d="M54 39 100 19V65L54 85Z" fill="var(--shade)" />
      <path d="M21 27 67 7 79 11 33 31V45L21 41Z" fill="var(--orange)" stroke="none" />
      <g transform="matrix(1 -.43 0 1 61 43)" stroke="none">
        <rect width="25" height="18" rx="1" fill="var(--paper)" />
        <path
          d="M3 4H15M3 6H11M3 9V15M5 9V15M8 9V15M9 9V15M11 9V15M14 9V15M17 9V15M18 9V15M20 9V15M22 9V15"
          stroke="var(--ink)"
        />
      </g>
      <path
        d="M6 57V48L4 50M6 48 8 52M12 59V50L10 52M12 50 14 54M3 58 16 63"
        stroke="var(--ink)"
        strokeWidth="1.2"
        fill="none"
      />
    </g>
  );
}

function Pallet() {
  return (
    <g transform="translate(48 18)">
      <path d="M-7 130 90 89 208 130 108 175Z" fill="var(--top)" />
      <path d="M-7 130 108 175 208 130V153L108 198 -7 153Z" fill="var(--shade)" />
      <path d="M-7 130 108 175V198L-7 153Z" fill="var(--cardboard)" />
      <path
        d="M6 141 44 156V167L6 152ZM57 161 95 176V187L57 172ZM119 176 151 161V172L119 187ZM163 156 197 141V152L163 167Z"
        fill="var(--ink)"
      />
      <defs>
        <g id="s02box">
          <Box />
        </g>
      </defs>
      {[46, 0].map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <use href="#s02box" x="46" />
          <use href="#s02box" y="20" />
          <use href="#s02box" x="100" y="20" />
          <use href="#s02box" x="54" y="40" />
        </g>
      ))}
    </g>
  );
}

function Parcel() {
  return (
    <g transform="translate(42 22) scale(2.16)">
      <Box />
    </g>
  );
}

function Rack() {
  return (
    <g strokeLinejoin="round">
      <path d="M47 24 104 1 252 56V188L194 211 47 157Z" fill="var(--shade)" />
      <path d="M47 24 104 1 252 56 194 80Z" fill="var(--top)" />
      <path d="M47 24 194 80V211L47 157Z" fill="var(--ink)" />
      <path d="M252 56V188L194 211V80Z" fill="var(--muted)" />
      <g fill="none" stroke="var(--line)" strokeWidth="4">
        <path d="M198 82 248 185M248 59 198 207M198 143 248 122" />
      </g>
      {[0, 62].map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${55 + 45 * i} ${31 + 17 * i}) scale(.72)`}>
              <Box />
            </g>
          ))}
          <path d="M47 82 194 137V146L47 91Z" fill="var(--orange)" />
          <path d="M53 88 71 95M143 122 161 129" stroke="var(--paper)" strokeWidth="3" />
        </g>
      ))}
      <path d="M47 24 194 80V212M47 158V24M252 56V188" fill="none" stroke="var(--ink)" strokeWidth="7" />
    </g>
  );
}

function Film() {
  return (
    <g transform="rotate(13 150 110)">
      <defs>
        <linearGradient id="s02film">
          <stop stopColor="var(--orange)" />
          <stop offset=".28" stopColor="var(--shine)" />
          <stop offset=".51" stopColor="var(--orange)" />
          <stop offset="1" stopColor="var(--rust)" />
        </linearGradient>
      </defs>
      <path d="M120 43Q188 77 248 36V167Q184 207 120 174Z" fill="var(--orange)" opacity=".55" />
      <path d="M172 56Q214 72 248 36V167Q214 191 172 186Z" fill="var(--paper)" opacity=".24" />
      <path d="M56 46V175C56 210 182 210 182 175V46Z" fill="url(#s02film)" />
      <ellipse cx="119" cy="46" rx="63" ry="25" fill="var(--shine)" />
      {[55, 49, 43, 37].map((r) => (
        <ellipse key={r} cx="119" cy="46" rx={r} ry={r * 0.39} fill="none" stroke="var(--orange)" />
      ))}
      <ellipse cx="119" cy="46" rx="31" ry="13" fill="var(--top)" />
      <ellipse cx="119" cy="46" rx="25" ry="10" fill="var(--shade)" />
      <path
        d="M56 67C56 98 182 98 182 67M56 74C56 105 182 105 182 74M56 157C56 188 182 188 182 157"
        stroke="var(--paper)"
        opacity=".38"
        fill="none"
      />
    </g>
  );
}

const artwork = { Pallet, Parcel, Rack, Film };

export default function S02() {
  return (
    <Section id="s02" className={s.services} aria-labelledby="services-title">
      <Container>
        <Heading level={2} id="services-title">
          {title}
        </Heading>
        <div className={s.options}>
          {services.map(({ href, name, task, art }) => (
            <Link
              className={s.option}
              data-goal="service_select"
              data-service={href.slice(1)}
              href={href}
              key={href}
            >
              <svg className={s.art} viewBox="0 0 300 230" aria-hidden="true">
                <ellipse
                  cx="150"
                  cy="203"
                  rx="104"
                  ry="15"
                  fill="var(--ink)"
                  opacity=".1"
                  filter="blur(var(--space-xs))"
                />
                <g className={s.item}>{artwork[art]()}</g>
              </svg>
              <div className={s.caption}>
                <Heading level={3}>
                  {name}
                  <ArrowUpRight aria-hidden="true" size="1em" />
                </Heading>
                <p>{task}</p>
              </div>
            </Link>
          ))}
        </div>
        <Accordion className={s.directory} title={catalogLabel}>
          <Link href="/prices#method">FBS · Сборка и хранение</Link>
          {tariffGroups.map(({ name, anchor }) => (
            <Link key={anchor} href={'/prices#' + anchor}>
              {name}
            </Link>
          ))}
        </Accordion>
      </Container>
    </Section>
  );
}
