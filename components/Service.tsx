import { publicPath } from '@/lib/paths';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import s from './Service.module.css';

const copy = {
  home: 'АЛГА',
  back: 'Главная',
  more: 'Другие разделы',
  location: 'Казань',
  brand: ' | АЛГА, Казань',
};
const services = {
  fbo: {
    name: 'Поставки FBO',
    title: 'Поставки FBO из Казани',
    intro:
      'Подготовим партию для склада Wildberries или Ozon. Сверим товар, упакуем и распределим короба по направлениям.',
    image: 'tower',
    action: 'Рассчитать партию',
    task: 'FBO. Проверка, упаковка, маркировка, сборка коробов и отгрузка',
    heading: 'Что подготовить к поставке',
    rows: [
      [
        'Список товаров',
        'Укажите артикулы, штрихкоды и количество каждой позиции. Если у одного товара несколько цветов или размеров, внесите каждый вариант отдельной строкой.',
      ],
      [
        'Требования к упаковке',
        'Опишите, в чём приедет товар. Отметьте, где нужно заменить пакет, добавить защиту или наклеить новую этикетку.',
      ],
      [
        'Склады назначения',
        'Для каждого склада укажите количество товара и дату приёмки. До отправки сверьте распределение с заявкой в кабинете маркетплейса.',
      ],
    ],
  },
  fbs: {
    name: 'Заказы FBS',
    title: 'Сборка заказов FBS',
    intro:
      'Товар хранится на складе АЛГА в Казани. Когда покупатель оформляет заказ, мы собираем посылку, упаковываем и передаём маркетплейсу.',
    image: 'carry',
    action: 'Рассчитать работы',
    task: 'FBS',
    heading: 'Как запустить FBS',
    rows: [
      [
        'Оцените запас',
        'Перечислите артикулы, размеры и количество единиц. Для оценки хранения нужны габариты товара в упаковке и срок, на который оставляете запас.',
      ],
      [
        'Опишите обычный заказ',
        'Сколько товаров покупают вместе? Если продаёте наборы, укажите состав каждого и нужна ли общая упаковка.',
      ],
      [
        'Согласуйте график',
        'Сверьте с менеджером время передачи новых заказов, сроки сборки и место отгрузки. Уточните отдельно порядок работы в выходные.',
      ],
    ],
  },
  packing: {
    name: 'Упаковка',
    title: 'Упаковка для Wildberries и Ozon',
    intro: 'Подберём материалы под ваш товар, проверим упаковку и нанесём маркировку перед отгрузкой.',
    image: 'packing',
    action: 'Рассчитать упаковку',
    task: 'Упаковка и маркировка товара',
    heading: 'Как выбрать упаковку',
    rows: [
      [
        'Одежда и текстиль',
        'Измерьте вещь в сложенном виде. Пакет должен закрываться без натяжения, а этикетка целиком помещаться на ровной стороне.',
      ],
      [
        'Хрупкие товары',
        'Покажите выступающие детали и углы на фото. Для подбора защиты нужны размеры изделия и свободное место внутри короба.',
      ],
      [
        'Наборы',
        'Перечислите предметы в комплекте. Отдельно укажите, какие части нужно зафиксировать, чтобы они не ударялись друг о друга в пути.',
      ],
    ],
  },
  prices: {
    name: 'Тарифы',
    title: 'Сколько стоит фулфилмент',
    intro:
      'Для FBO выберите работы и направление доставки. Для FBS укажите объём товара в упаковке. Калькулятор покажет цену за единицу и за всю партию.',
    image: 'open-box',
    action: 'Рассчитать стоимость',
    task: 'Проверка, упаковка и маркировка',
    heading: 'Как читать смету',
    rows: [
      [
        'Работа и материалы',
        'Проверьте, включает ли упаковка стоимость пакета или короба. Если материалы идут отдельной строкой, прибавьте их к стоимости работы.',
      ],
      [
        'Объём и скидки',
        'Ставка FBS зависит от объёма одной упакованной единицы. Включайте скидку в расчёт, если она согласована для вашей партии.',
      ],
      [
        'Хранение и доставка',
        'Хранение по FBS — 6 копеек за литр в сутки. Для доставки по FBO выберите город и количество коробов или палет.',
      ],
    ],
  },
  documents: {
    name: 'Документы',
    title: 'Документы для работы с АЛГА',
    intro:
      'Перед первой поставкой запросите у менеджера договор и приложения. Ниже собрали важные условия, которые стоит проверить.',
    image: 'bench',
    action: 'Перейти к контактам',
    task: '',
    heading: 'Что сверить до подписания',
    rows: [
      [
        'Договор',
        'Проверьте реквизиты сторон, полномочия подписантов, сроки оплаты и порядок расторжения. Уточните, как забрать остатки со склада.',
      ],
      [
        'Приложение с тарифами',
        'Сверьте дату действия ставок, состав работ, единицы расчёта и стоимость материалов. Проверьте, как стороны согласуют дополнительные расходы.',
      ],
      [
        'Акт приёмки',
        'Запросите образец акта. Проверьте, где указаны артикулы, фактическое количество и состояние товара. Уточните, кто фиксирует расхождения и в какой срок.',
      ],
    ],
  },
};
type Route = keyof typeof services;

export function serviceMetadata(route: Route) {
  const page = services[route];
  return { title: page.title + copy.brand, description: page.intro, alternates: { canonical: '/' + route } };
}

export default function Service({ route, children }: { route: Route; children: ReactNode }) {
  const page = services[route];
  const target =
    route === 'fbs'
      ? '/calculator/?scheme=FBS'
      : route === 'prices'
        ? '/calculator/'
        : page.task
          ? '/calculator/?task=' + encodeURIComponent(page.task)
          : '/contacts';
  return (
    <>
      <section className={`section ${s.hero}`}>
        <div className={`wrap ${s.grid}`}>
          <div className={s.text}>
            <div className={`kicker ${s.path}`}>
              <Link href="/">{copy.back}</Link>
              <ArrowRight size={16} aria-hidden />
              {page.name}
            </div>
            <h1>{page.title}</h1>
            <p>{page.intro}</p>
            <Link className="btn hot" href={target}>
              {page.action}
              <ArrowUpRight aria-hidden />
            </Link>
          </div>
          <div className={`${s.art} ${s[page.image]}`} aria-hidden>
            <Image
              src={publicPath(`/images/${page.image}.webp`)}
              alt=""
              fill
              sizes="(max-width: 800px) 92vw, 43vw"
              unoptimized
              preload
            />
            <div className={s.label}>
              <span className="kicker">
                {copy.home} / {copy.location}
              </span>
              <strong className="lead">{page.name}</strong>
            </div>
          </div>
        </div>
      </section>
      <section className={`section ${s.guide}`}>
        <div className={`wrap ${s.grid}`}>
          <h2>{page.heading}</h2>
          <div>
            {page.rows.map(([heading, body], index) => (
              <details key={heading} open={index === 0}>
                <summary className="lead">
                  {heading}
                  <Plus aria-hidden />
                </summary>
                <p>{body}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      {children}
      <nav className={`wrap ${s.links}`} aria-label={copy.more}>
        {Object.entries(services)
          .filter(([slug]) => slug !== route)
          .map(([slug, other]) => (
            <Link key={slug} href={'/' + slug}>
              {other.name}
              <ArrowUpRight size={18} aria-hidden />
            </Link>
          ))}
      </nav>
    </>
  );
}
