'use client';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { copy, situations } from '@/config/content/S06';
import { SelectControl } from '@/components/FormField';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  PackageOpen,
  Clock3,
  ChartNoAxesCombined,
  Warehouse,
  SearchCheck,
  Factory,
  Boxes,
} from 'lucide-react';
import css from './S06.module.css';

const icons = [PackageOpen, Clock3, ChartNoAxesCombined, Warehouse, SearchCheck, Factory, Boxes];

function Distribution() {
  const [local, setLocal] = useState(60);
  return (
    <label className={css.split}>
      <span className="small">{copy.example}</span>
      <input
        className="ym-disable-keys"
        type="range"
        min={0}
        max={100}
        value={local}
        onChange={(event) => setLocal(event.currentTarget.valueAsNumber)}
      />
      <span className={css.cities}>
        {copy.cities.map((city, i) => (
          <span key={city}>
            {city} {i ? 100 - local : local} {copy.unit}
          </span>
        ))}
      </span>
    </label>
  );
}

export default function S06() {
  const [index, setIndex] = useState(0);
  const [person, question, cost, benefit, action] = situations[index];
  const Icon = icons[index];

  return (
    <Section id="s06" aria-labelledby="s06-title">
      <Container>
        <Heading level={2} id="s06-title">
          {copy.title}
        </Heading>
        <p className={`lead ${css.intro}`}>{copy.copy}</p>
        <div className={css.grid}>
          <div>
            <span className="kicker">{copy.label}</span>
            <ChoiceGroup
              className={css.options}
              label={copy.button}
              options={situations.map(([name]) => name)}
              value={index}
              onChange={setIndex}
              suffix={<ArrowRight size="var(--icon-md)" aria-hidden />}
            />
            <label className={css.mobile}>
              <SelectControl
                aria-label={copy.button}
                value={index}
                onChange={(event) => setIndex(Number(event.target.value))}
              >
                {situations.map(([name], i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </SelectControl>
              <ChevronDown aria-hidden />
            </label>
          </div>
          <div className={css.panel}>
            <div key={person} aria-live="polite" className={css.answer}>
              <Icon size={56} strokeWidth={1.6} aria-hidden />
              <Heading level={3}>{question}</Heading>
              <p>{cost}</p>
              <p>
                <strong>{benefit}</strong>
              </p>
            </div>
            {index === 5 && <Distribution />}
            <LinkButton href="#s07">
              {action}
              <ArrowDown size="var(--icon-md)" aria-hidden />
            </LinkButton>
          </div>
        </div>
      </Container>
    </Section>
  );
}
