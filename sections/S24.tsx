'use client';

import { publicPath } from '@/lib/paths';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { Plus, X } from 'lucide-react';
import s from './S24.module.css';

const t = {
  title: 'Приезжайте. Всё покажем сами',
  copy: 'Выберите, что показать в первую очередь. Можно начать с ворот, заглянуть на приёмку и дойти до упаковочного стола.',
  date: 'Желаемая дата',
  submit: 'Подготовить маршрут',
  route: 'Маршрут экскурсии',
  draft: 'Ваш маршрут',
  demo: 'Дату и время визита подтвердите с менеджером до поездки.',
  edit: 'Изменить маршрут',
  close: 'Закрыть',
  empty: 'Выберите хотя бы одну остановку.',
  photo: 'Ворота склада',
  stops: [
    ['Ворота', 'Куда подъехать водителю с поставкой?'],
    ['Приёмка', 'Как сверяют количество и отмечают брак?'],
    ['Упаковочный стол', 'Как подберут упаковку для моего товара?'],
  ],
};
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' }).format(new Date());

export default function S24() {
  const [route, setRoute] = useState([0, 1, 2]);
  const [date, setDate] = useState('');
  const draft = useRef<HTMLDialogElement>(null);
  return (
    <section id="s24" className={`section ${s.tour}`}>
      <div className={`wrap ${s.layout}`}>
        <div className={s.intro}>
          <h2>{t.title}</h2>
          <p>{t.copy}</p>
          <div className={s.photo}>
            <Image src={publicPath('/images/dock.webp')} fill sizes="(max-width: 760px) 92vw, 48vw" alt={t.photo} />
          </div>
        </div>
        <form
          className={s.pass}
          onSubmit={(event) => {
            event.preventDefault();
            if (route.length) draft.current?.showModal();
          }}
        >
          <h3>{t.route}</h3>
          <div>
            {t.stops.map(([name], id) => {
              const order = route.indexOf(id) + 1;
              return (
                <button
                  key={name}
                  type="button"
                  className={s.stop}
                  aria-pressed={!!order}
                  onClick={() =>
                    setRoute((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
                  }
                >
                  <span>{order || <Plus size={18} aria-hidden />}</span>
                  {name}
                </button>
              );
            })}
          </div>
          {!route.length && (
            <p role="alert" className="small">
              {t.empty}
            </p>
          )}
          <label className={s.date}>
            {t.date}
            <input
              type="date"
              required
              min={today()}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
          <button className="btn" disabled={!route.length}>
            {t.submit}
          </button>
        </form>
      </div>
      <dialog ref={draft} aria-labelledby="tour-draft">
        <form method="dialog">
          <button aria-label={t.close}>
            <X />
          </button>
          <h3 id="tour-draft">{t.draft}</h3>
          <p>
            {t.date} <strong>{date.split('-').reverse().join('.')}</strong>
          </p>
          <ol className={s.questions}>
            {route.map((i) => (
              <li key={i}>
                <strong>{t.stops[i][0]}</strong>
                <p>{t.stops[i][1]}</p>
              </li>
            ))}
          </ol>
          <p className="small">{t.demo}</p>
          <button className="btn">{t.edit}</button>
        </form>
      </dialog>
    </section>
  );
}
