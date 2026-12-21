import Link from 'next/link';
import { tariffs } from '@/config/tariffs';
import { prices } from '@/config/prices';
import { publicPath } from '@/lib/paths';
import s from './Rates.module.css';

export default function Rates() {
  const groups = Array.from(new Set(tariffs.operations.map(r => r.group)));
  return <section className={`wrap ${s.prices}`}>
    <h2>{prices.heading}</h2><p>{prices.hint}</p>
    <a download href={publicPath('/prices/alga.csv')}>{prices.download}</a>
    {groups.map(group => <section key={group} id={'group-'+tariffs.operations.find(r=>r.group===group)!.id.toLowerCase()}>
      <h3>{group}</h3>
      {tariffs.operations.filter(r => r.group === group).map(r =>
        <article className={s.line} key={r.id} id={r.id.toLowerCase()} tabIndex={-1}>
          <div><a href={'#'+r.id.toLowerCase()}>{r.name}</a><p>{r.description}</p></div>
          <span>{r.unit}</span><b>{r.price === null ? prices.ask : `${r.price} ₽`}</b>
        </article>)}
    </section>)}
    <p>{prices.fbs}</p><Link className="btn hot" href="/calculator?scheme=FBS">{prices.calculator}</Link>
  </section>;
}
