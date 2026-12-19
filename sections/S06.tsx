'use client';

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

const copy = {
  title: 'У каждого селлера свои задачи',
  copy: 'Деньги на аренду, свободные вечера или время на новые товары? Выберите свою ситуацию.',
  button: 'Выбрать свой масштаб бизнеса',
  label: 'Кто я?',
  example: 'Пример распределения',
  cities: ['Казань', 'Москва'],
  unit: 'шт.',
};
const situations = [
  [
    'Только начинаю',
    'Первая партия ещё не продана, а аренду уже платить?',
    'Деньги на помещение и оборудование уходят из бюджета на закупку товара.',
    'Сравнить запуск своего склада с обработкой первой партии у АЛГА. Уточнить минимальный объём.',
    'Рассчитать первую партию',
  ],
  [
    'Упаковываю сам',
    'Снова полночь. Вы ещё клеите этикетки?',
    'Вечера уходят на упаковку. На новые карточки и поиск поставщиков не остаётся времени.',
    'Передать упаковку и маркировку, оставить себе продажи.',
    'Посчитать мои часы',
  ],
  [
    'Расту',
    'А если завтра заказов станет в три раза больше?',
    'Когда смена не справляется, заказы ждут сборки. Срочно нужны люди и место.',
    'Сравнить обычную загрузку с пиковой и заранее обсудить доступную мощность АЛГА.',
    'Проверить нагрузку',
  ],
  [
    'У меня свой склад',
    'Вы хотели продавать товары или стать начальником склада?',
    'Аренда, поиск грузчиков, смены сортировщиков и сверка остатков занимают деньги и время даже в тихий месяц.',
    'Сравнить одинаковый объём работ. Посмотреть, что выгодно оставить у себя, что передать.',
    'Сравнить со своим складом',
  ],
  [
    'Уже работаю с фулфилментом',
    'Почему я опять ищу свою коробку?',
    'Переписка о пересорте, повторные проверки и поиск пропавших единиц отнимают время.',
    'Передать пробную партию и проверить именно то, на чём подвёл старый склад.',
    'Проверить АЛГА на одной партии',
  ],
  [
    'Я производитель',
    'Цех выпустил партию. Кто разложит её по городам?',
    'Люди из цеха отвлекаются на маркировку, сортировку и подготовку поставок.',
    'Подготовить задание для АЛГА на разделение выпуска по направлениям.',
    'Распределить выпуск',
  ],
  [
    'Я крупный селлер',
    'Сезон закончился. Аренда осталась.',
    'После пика часть площади простаивает, в сезон может не хватить смен.',
    'Обсудить условия на обычный месяц и на пик, сравнить со своими затратами.',
    'Запросить условия на сезон',
  ],
] as const;
const icons = [PackageOpen, Clock3, ChartNoAxesCombined, Warehouse, SearchCheck, Factory, Boxes];

function Distribution() {
  const [local, setLocal] = useState(60);
  return (
    <label className={css.split}>
      <span className="small">{copy.example}</span>
      <input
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
  function choose(next: number) {
    setIndex(next);
    window.dispatchEvent(new CustomEvent('alga:person', { detail: next }));
  }
  return (
    <section className="section" id="s06" aria-labelledby="s06-title">
      <div className="wrap">
        <h2 id="s06-title">{copy.title}</h2>
        <p className={`lead ${css.intro}`}>{copy.copy}</p>
        <div className={css.grid}>
          <div>
            <span className="kicker">{copy.label}</span>
            <div className={css.options} role="group" aria-label={copy.button}>
              {situations.map(([name], i) => (
                <button type="button" key={name} onClick={() => choose(i)} aria-pressed={i === index}>
                  {name}
                  <ArrowRight size={22} aria-hidden />
                </button>
              ))}
            </div>
            <label className={css.mobile}>
              <select
                aria-label={copy.button}
                value={index}
                onChange={(event) => choose(Number(event.target.value))}
              >
                {situations.map(([name], i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden />
            </label>
          </div>
          <div className={css.panel}>
            <div key={person} aria-live="polite" className={css.answer}>
              <Icon size={56} strokeWidth={1.6} aria-hidden />
              <h3>{question}</h3>
              <p>{cost}</p>
              <p>
                <strong>{benefit}</strong>
              </p>
            </div>
            {index === 5 && <Distribution />}
            <a href="#s07" className="btn" onClick={() => choose(index)}>
              {action}
              <ArrowDown size={20} aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
