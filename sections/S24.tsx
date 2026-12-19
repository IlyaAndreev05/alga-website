'use client';

import { publicPath } from '@/lib/paths';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import s from './S24.module.css';

const tour = {
  title: 'Приезжайте. Всё покажем сами',
  route: 'Маршрут экскурсии',
  photo: 'Ворота склада',
  stops: [
    ['Приёмка', 'Как сверяем количество и отмечаем брак.'],
    ['Хранение', 'Как находим нужный артикул среди тысяч коробок.'],
    ['Упаковка', 'Как выбираем защиту для вашего товара.'],
    ['Отгрузка', 'Как проверяем и передаём заказы маркетплейсу.'],
  ],
  action: 'Записаться на экскурсию',
  request: 'Хочу приехать на склад АЛГА в Казани. Когда можно записаться на экскурсию?',
};

export default function S24() {
  function requestVisit() {
    window.dispatchEvent(new CustomEvent('alga:request', { detail: tour.request }));
  }
  return (
    <section id="s24" className={`section ${s.tour}`} aria-labelledby="tour-title">
      <div className={`wrap ${s.layout}`}>
        <div className={s.intro}>
          <h2 id="tour-title">{tour.title}</h2>
          <div className={s.photo}>
            <Image src={publicPath('/images/dock.webp')} fill sizes="(max-width: 760px) 92vw, 48vw" alt={tour.photo} />
          </div>
        </div>
        <div className={s.pass}>
          <h3>{tour.route}</h3>
          <ol>
            {tour.stops.map(([name, description], i) => (
              <li key={name}>
                <span aria-hidden>{i + 1}</span>
                <div>
                  <strong>{name}</strong>
                  <p className="small">{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <button type="button" className="btn" onClick={requestVisit}>
            {tour.action}
            <ArrowUpRight size={20} aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
