const phone = '+7 905 372-54-65';
const email = 'afc-kzn@yandex.ru';
export const site = {
  brand: 'АЛГА',
  descriptor: 'ФУЛФИЛМЕНТ ЦЕНТР',
  phone,
  phoneHref: 'tel:' + phone.replace(/[^+0-9]/g, ''),
  email,
  emailHref: 'mailto:' + email,
  contact: 'Айсылу',
  hours: '09:00–20:00 без выходных',
  address: '420004, Казань, Кировский район, Горьковское шоссе, 28',
  yandex: 'https://yandex.ru/maps/-/CXEFnXks',
  gis: 'https://go.2gis.com/WdAGX',
  account: 'https://app.mpfit.ru/',
  domains: ['alga-fulfillment.ru', 'algaful.ru'],
};
export const siteURL = process.env.SITE_URL || 'http://localhost:3000';
export const indexable = process.env.NEXT_PUBLIC_INDEXABLE === '1' &&
  siteURL.startsWith('https://') && site.domains.includes(new URL(siteURL).hostname);

export const legalLinks = [
  { path: '/privacy', text: 'Политика конфиденциальности' },
  { path: '/consent', text: 'Согласие на обработку ПДн' },
  { path: '/cookies', text: 'Cookie' },
] as const;

export const operator = { name: '', address: '', email: '', confirmed: false };
export const metrikaId = 115217323;

export const nav = [
  ['Услуги', '/#s02'],
  ['Склад', '/#s22'],
  ['WMS', '/#wms'],
  ['Блог', '/blog'],
  ['Контакты', '/contacts'],
];
export const shell = {
  ...site,
  calc: 'Калькулятор',
  lk: 'Личный кабинет',
  menu: 'Меню',
  close: 'Закрыть меню',
  top: 'Наверх',
  city: 'Фулфилмент в Казани',
  cityTime: 'по Москве',
  legal: 'Персональные данные',
  company: 'О компании',
  services: 'Услуги',
  serviceLinks: [
    ['Поставки FBO', '/fbo'],
    ['Заказы FBS', '/fbs'],
    ['Хранение', '/storage'],
    ['Упаковка', '/packing'],
    ['Прайс-лист', '/prices'],
  ],
  companyLinks: [
    ['Склад', '/#s22'],
    ['Сценарии поставок', '/#s09'],
    ['Блог', '/blog'],
    ['Документы', '/documents'],
    ['Контакты', '/contacts'],
  ],
};
