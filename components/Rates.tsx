import { publicPath } from '@/lib/paths';
import { rates, tiers, groups, money, storageRate } from '@/lib/quote';
import s from './Rates.module.css';
const copy = {
  title: 'Прайс по операциям',
  download: 'Скачать тарифы в CSV',
  line: 'FBS под ключ',
  note:
    'Приёмка, сборка, маркировка, сканирование КИЗ и отгрузка включены. Хранение — ' +
    money(storageRate) +
    ' за литр в сутки.',
  conditions:
    'В таблице указана стоимость за единицу с учётом исходного габарита. В калькуляторе можно изменить габарит и количество по каждой операции.',
  calc: 'Рассчитать поставку',
  fbs: 'Рассчитать FBS',
  other: 'Сборка FBS',
  unit: 'шт.',
  max: 'до',
  liter: 'л',
};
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
        <p>{copy.note}</p>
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
        <a className="btn hot" href={publicPath('/calculator/?scheme=FBS')}>
          {copy.fbs}
        </a>
      </details>
      {[...groups, copy.other].map((group) => (
        <details key={group}>
          <summary>{group}</summary>
          {rates
            .filter((r) => r.group === group)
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
      <a className="btn hot" href={publicPath('/calculator/')}>
        {copy.calc}
      </a>
    </section>
  );
}
