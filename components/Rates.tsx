'use client';
import { useState } from 'react';
import { InputField } from './FormField';
import { matchesService } from '@/lib/serviceSearch';
import { Heading } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { tariffGroups } from '@/lib/tariffGroups';
import { prices } from '@/config/prices';
import { publicPath } from '@/lib/paths';
import s from './Rates.module.css';

export default function Rates() {
  const [query, setQuery] = useState('');
  const groups = tariffGroups
    .map((group) => ({
      ...group,
      operations: group.operations.filter((op) =>
        matchesService(query, op.name, op.group, op.unit, op.id),
      ),
    }))
    .filter((group) => group.operations.length);
  return (
    <section id="rates" className={`wrap ${s.prices}`}>
      <Heading level={2}>{prices.heading}</Heading>
      <p>{prices.hint}</p>
      <a download href={publicPath('/prices/alga.csv')}>
        {prices.download}
      </a>
      <InputField
        type="search"
        label="Поиск услуг"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {!groups.length && <p role="status">Услуги не найдены.</p>}
      {groups.map(({ name, anchor, operations }) => (
        <section key={anchor} id={anchor}>
          <Heading level={3}>{name}</Heading>
          {operations.map((r) => (
            <article className={s.line} key={r.id} id={r.id.toLowerCase()} tabIndex={-1}>
              <div>
                <a href={'#' + r.id.toLowerCase()}>{r.name}</a>
                {r.adjustable && <p>По габариту</p>}
              </div>
              <span>{r.unit}</span>
              <b>{r.price.toLocaleString('ru-RU')} ₽</b>
            </article>
          ))}
        </section>
      ))}
      <p>{prices.fbo}</p>
      <LinkButton variant="primary" href="/calculator/?scheme=FBO">
        {prices.calculator}
      </LinkButton>
    </section>
  );
}
