export const contactPath = '/contacts';

export const navigation = {
  main: 'Основная навигация',
  nav: [
    ['Для партнёров', '/partners'],
    ['Блог', '/blog'],
    ['Контакты', contactPath],
  ],
  calc: 'Калькулятор',
  lk: 'Личный кабинет',
  menu: 'Открыть меню',
  close: 'Закрыть меню',
  top: 'Наверх',
  chat: 'Чат с менеджером в разработке',
  city: 'Фулфилмент в Казани',
  cityTime: 'по Москве',
  legal: 'Персональные данные',
  company: 'О компании',
  services: 'Услуги',
  domains: 'Наши домены:',
  serviceLinks: [
    ['Поставки FBO', '/fbo'],
    ['Заказы FBS', '/fbs'],
    ['Хранение', '/storage'],
    ['Упаковка', '/packing'],
    ['Все услуги', '/prices'],
    ['Сравнение расходов на склад', '/warehouse-costs'],
  ],
  companyLinks: [
    ['Для партнёров', '/partners'],
    ['Видео склада', '/blog/sklad-kazan'],
    ['Блог', '/blog'],
    ['Документы', '/documents'],
    ['Контакты', contactPath],
  ],
} as const;

export const arrival = {
  pageTitle: 'Контакты АЛГА — склад в Казани',
  label: 'Контакты',
  maps: 'Открыть адрес на карте',
  yandex: 'Яндекс Карты',
  twoGis: '2ГИС',
  locationTitle: 'Вот где нас найти',
  locationCta: 'Контакты склада',
  sign: 'КАЗАНЬ',
} as const;
