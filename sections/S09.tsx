'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Pause, Play, X, Coffee, Shirt, SprayCan, Baby, Tent, BookOpen, Gift } from 'lucide-react';
import { connectConveyor, Carton, Rollers } from './CaseConveyor';
import s from './S09.module.css';

const copy = {
  title: 'Кейсы и отзывы клиентов',
  reviews: 'Отзывы об АЛГА',
  sources: [
    ['Яндекс Карты', 'https://yandex.ru/maps/org/alga_fulfilment_tsentr/167659098015/reviews/'],
    ['2ГИС', 'https://2gis.ru/kazan/firm/70000001117728729/tab/reviews'],
  ],
  intro: 'Откройте коробку с вашим товаром. На конвейере — пять историй клиентов и два сценария упаковки.',
  scenario: 'Сценарий',
  automation: 'Для FBS заказы поступают в складскую систему WMS по API. Сборка начинается без ручной передачи заданий и без доступа к вашему личному кабинету.',
  pause: 'Остановить конвейер',
  play: 'Запустить конвейер',
  open: 'Открыть кейс',
  close: 'Закрыть кейс',
  action: 'Хочу так же',
  labels: ['Задача', 'Что сделали', 'Результат'],
  scenarioLabels: ['Задача', 'Как упаковать', 'Что проверить'],
};
const examples = [
  {
    name: 'Детские товары',
    mark: 'Детские',
    market: 'FBO',
    icon: Baby,
    work: 'Принять контейнеры, разгрузить и подготовить партию к отгрузке на маркетплейс',
    story: [
      'Из Китая могли одновременно прийти два или три контейнера. В каждом — около 2–3 тысяч единиц товара.',
      'Приняли сразу два контейнера и подготовили обе партии для поставки по FBO.',
      'За сутки обработали оба контейнера и отгрузили товар на маркетплейс.',
    ],
  },
  {
    name: 'Дом и туризм',
    mark: 'Туризм',
    market: 'FBS',
    icon: Tent,
    work: 'Адресное хранение, видеозапись операций, сборка заказов и две отгрузки в день',
    story: [
      'Поставщику нужны были место для нескольких фур, видеозапись операций и обработка от 500 единиц в день.',
      'Разместили 3–5 тысяч единиц по адресам хранения. Запланировали два выезда ежедневно.',
      'Заказы отгружаем в тот же день. Согласованный срок от заказа до отгрузки — до 14 часов.',
    ],
  },
  {
    name: 'Одежда',
    mark: 'Одежда',
    market: 'FBS',
    icon: Shirt,
    work: 'Адресное хранение, учёт кодов маркировки «Честный знак», сборка и отгрузка заказов',
    story: [
      'Поставщик белья и другой одежды первого слоя привозит от 10 паллет в неделю. В ассортименте более 150 SKU.',
      'Распределили товар по ячейкам. При сборке сканируем коды «Честного знака» и привязываем их к конкретным единицам.',
      'Отгружаем дважды в день. Ежедневный объём — от 500 единиц.',
    ],
  },
  {
    name: 'Детские книги',
    mark: 'Книги',
    market: 'Хранение и сборка',
    icon: BookOpen,
    work: 'Приёмка на паллетах, хранение и сборка заказов',
    story: [
      'При объёме около 500 заказов в день продавцу нужно было уложиться в 20 ₽ за книгу вместе с хранением.',
      'Разобрали схему приёмки на паллетах и включили хранение в расчёт.',
      'Согласовали с клиентом ставку 20 ₽ за единицу с хранением для его объёма.',
    ],
  },
  {
    name: 'Бытовая химия',
    mark: 'Химия',
    market: 'FBS',
    icon: SprayCan,
    work: 'Приёмка фуры, сканирование «Честного знака» на каждой единице и отгрузка заказов',
    story: [
      'Клиент планировал привозить по фуре в неделю. На каждой единице требовалось проверить код маркировки.',
      'Приняли фуру и отсканировали коды «Честного знака» поштучно.',
      'За неделю отгрузили по FBS всю партию из фуры.',
    ],
  },
  {
    name: 'Керамика',
    mark: 'Керамика',
    market: 'Сценарий упаковки',
    scenario: true,
    icon: Coffee,
    work: 'Проверка на брак, упаковка в пузырчатую плёнку и коробки, маркировка',
    story: [
      'Защитить керамические кружки при перевозке.',
      'Проверить края на сколы. Обернуть каждую кружку плёнкой, отдельно защитить ручку и заполнить пустоты в коробке.',
      'Кружка не двигается внутри коробки, а ручка не касается стенки.',
    ],
  },
  {
    name: 'Подарочные наборы',
    mark: 'Наборы',
    market: 'Сценарий упаковки',
    scenario: true,
    icon: Gift,
    work: 'Комплектация наборов, упаковка в коробки и маркировка',
    story: [
      'Собрать разные товары в один набор и не перепутать комплектации.',
      'Сверить состав по списку, закрепить предметы в коробке и нанести маркировку набора.',
      'Цвета и количество совпадают с карточкой товара. Внешний штрихкод считывается.',
    ],
  },
];

export default function S09() {
  const stage = useRef<HTMLDivElement>(null);
  const belt = useRef<ReturnType<typeof connectConveyor> | null>(null);
  const [selected, select] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const current = examples[(selected ?? 0) % examples.length];

  useEffect(() => {
    const controller = connectConveyor(stage.current!, examples.length, select, setPaused);
    belt.current = controller;
    return () => {
      controller.destroy();
      belt.current = null;
    };
  }, []);

  return (
    <section id="s09" className="section">
      <div className="wrap">
        <div className={s.head}>
          <h2>{copy.title}</h2>
          <div>
            <p className="lead">{copy.intro}</p>
            <div className={s.reviews}>
              <span>{copy.reviews}</span>
              {copy.sources.map(([label, url]) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                  {label} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className={s.controls}>
          {examples.map(({ name, icon: Icon, scenario }, i) => (
            <button
              key={name}
              type="button"
              aria-expanded={selected !== null && selected % examples.length === i}
              aria-controls="shipment-story"
              onClick={(e) => belt.current?.choose(i, e.currentTarget)}
            >
              <Icon size={20} aria-hidden="true" />
              {scenario && <small>{copy.scenario}</small>} {name}
            </button>
          ))}
          <button
            type="button"
            aria-label={paused ? copy.play : copy.pause}
            title={paused ? copy.play : copy.pause}
            onClick={() => belt.current?.togglePause()}
          >
            {paused ? <Play size={19} /> : <Pause size={19} />}
          </button>
        </div>
      </div>
      <div ref={stage} className={s.stage}>
        <Rollers />
        {examples.map(({ name, icon, mark }, i) => (
          <button
            type="button"
            key={i}
            className={s.box}
            data-parcel={i}
            aria-label={`${selected === i ? copy.close : copy.open} · ${name}`}
            aria-controls="shipment-story"
            aria-expanded={selected === i}
            onClick={(e) => belt.current?.choose(i, e.currentTarget, true)}
          >
            <Carton name={mark} icon={icon} />
          </button>
        ))}
        <article id="shipment-story" aria-labelledby="shipment-title" className={s.story}>
          <header>
            <span className={s.code} aria-hidden="true" />
            <button type="button" aria-label={copy.close} onClick={() => belt.current?.close()}>
              <X size={22} />
            </button>
          </header>
          <h3 id="shipment-title">
            {current.name} · {current.market}
          </h3>
          <dl>
            {current.story.map((step, index) => (
              <div key={step}>
                <dt>{(current.scenario ? copy.scenarioLabels : copy.labels)[index]}</dt>
                <dd>{step}</dd>
              </div>
            ))}
          </dl>
          <Link
            className="btn hot"
            href={`/calculator/?task=${encodeURIComponent([current.scenario ? current.name : current.market + ' · ' + current.name, current.work].join('. '))}`}
          >
            {copy.action}
            <ArrowRight size={20} />
          </Link>
        </article>
      </div>
      <p className={`wrap ${s.automation}`}>{copy.automation}</p>
    </section>
  );
}
