import { loyalty } from '@/config/content/S20';
import { LoyaltyPortrait } from './LoyaltyPortrait';
import { Heading } from './ui/Primitives';
import ui from './ui/Primitives.module.css';
import s from './Loyalty.module.css';

const rubles = new Intl.NumberFormat('ru-RU');

export function Loyalty({ level }: { level: 2 | 3 }) {
  return (
    <section className={s.program} aria-label={loyalty.title}>
      <Heading level={level}>{loyalty.title}</Heading>
      <p>{loyalty.description}</p>
      <ol>
        {loyalty.tiers.map(({ revenue, discount }, index) => (
          <li key={revenue}>
            <LoyaltyPortrait strength={index} />
            <div className={s.summary}>
              <div className={s.level}>
                <span>Уровень {index + 1}</span>
                <span>от {rubles.format(revenue)} ₽</span>
              </div>
              <strong className={ui.badge} aria-label={`Скидка ${discount} процентов`}>
                {discount}%
              </strong>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
