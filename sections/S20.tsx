import { Loyalty } from '@/components/Loyalty';
import { Container, Heading, Section, Text } from '@/components/ui/Primitives';
import { ContactButton } from '@/components/ContactButton';
import { words } from '@/config/content/S20';
import { Person } from './S10Scene';

import s from './S20.module.css';

function Cargo() {
  return (
    <svg className={s.cargo} viewBox="0 0 510 176" aria-hidden="true">
      <path d="M5 118 396 85 505 127 111 175Z" fill="currentColor" opacity=".18" />
      <path d="M10 38 400 4 497 31 107 69Z" fill="var(--milk)" />
      <path d="M10 38 107 69V161L10 125Z" fill="currentColor" />
      <g transform="translate(107,69) skewY(-5.55)">
        <rect width="390" height="92" fill="var(--ink)" />
        {Array.from({ length: 31 }, (_, i) => (
          <path
            key={i}
            d={`M${9 + i * 12.3} 5v81`}
            stroke="var(--muted)"
            strokeWidth="5"
            opacity=".52"
          />
        ))}
        <text x="21" y="71" fontSize="var(--title)" fontWeight="700" fill="var(--milk)">
          {words.brand}
        </text>
        <rect x="345" y="12" width="32" height="18" fill="var(--orange)" />
      </g>
      <g transform="translate(15,46) skewY(19)" stroke="var(--line)" fill="none" strokeWidth="2">
        <path d="M0 0H86V74H0ZM43 0V74M10 0V74M32 0V74M54 0V74M76 0V74M5 48H37M49 48H81" />
      </g>
    </svg>
  );
}

export default function S20() {
  return (
    <Section id="s20" className={s.bulk}>
      <Container className={s.grid}>
        <div>
          <Heading level={2}>{words.title}</Heading>
          <p className={s.copy}>{words.copy}</p>
          <p className={s.terms}>{words.terms}</p>
          <ContactButton variant="secondary" fallbackHref="/contacts/#contact-channels">
            {words.button}
          </ContactButton>
        </div>
        <Cargo />
      </Container>
    </Section>
  );
}

export function PartnersOffer() {
  return (
    <Section id="s26">
      <Container className={s.grid}>
        <div className={s.sheet}>
          <Heading level={2}>{words.friend}</Heading>
          <Text>{words.reward}</Text>
        </div>
        <svg
          className={s.friends}
          viewBox="0 0 350 220"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="175" cy="109" r="98" stroke="none" fill="var(--accent-soft)" />
          <g transform="translate(108 84)">
            <Person />
          </g>
          <g transform="translate(243 84)">
            <Person staff />
          </g>
        </svg>
      </Container>
    </Section>
  );
}

export function LoyaltyOffer() {
  return (
    <Section id="s27" className={s.band}>
      <Container>
        <Loyalty level={2} />
      </Container>
    </Section>
  );
}
