import { publicPath } from '@/lib/paths';
import { rates, tiers, groups, money, storageRate } from '@/lib/quote';
import s from './Rates.module.css';
import { priceUI as copy } from '@/config/content';
export default function Rates() {
  return (
    <section className={`section wrap ${s.prices}`}>
      <h2>{copy.title}</h2>
      <p>{copy.conditions}</p>
      <p>
        <a href={publicPath('/prices/alga.csv')} download="ALGA.csv" className="btn">
          {copy.download}
        </a>
      </p>
      <details open>
        <summary>{copy.line}</summary>
        <p>{copy.note(money(storageRate))}</p>
        {tiers.map((t) => (
          <div key={t.id}>
            <span>
              {t.id} · {copy.max} {t.max.toLocaleString('ru-RU')} {copy.liter}
            </span>
            <b>
              {money(t.price)} / {copy.unit}
            </b>
          </div>
        ))}
        <a className="btn hot" data-cta="calculate" href={publicPath('/calculator/?scheme=FBS')}>
          {copy.fbs}
        </a>
      </details>
      {groups.map((group) => (
        <details key={group}>
          <summary>{group}</summary>
          {rates
            .filter((r) => r.group === group && (r.id < 39 || r.id > 41))
            .map((r) => (
              <div key={r.id}>
                <span>
                  {r.name}
                  {r.factor !== null && r.factor !== 1 ? ' · × ' + r.factor.toLocaleString('ru-RU') : ''}
                </span>
                <b>
                  {money(r.price * (r.factor ?? 1))} / {r.unit}
                </b>
              </div>
            ))}
        </details>
      ))}
      <a className="btn hot" data-cta="calculate" href={publicPath('/calculator/')}>
        {copy.calc}
      </a>
    </section>
  );
}
