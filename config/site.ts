// Точка входа редактора. Порядок исходной главной сохранён.
const phone = '+7 905 372-54-65';
export const site = {
  brand: 'АЛГА', descriptor: 'ФУЛФИЛМЕНТ ЦЕНТР', contact: 'Айсылу',
  phone, phoneHref: `tel:${phone.replace(/[^+0-9]/g, '')}`,
  email: 'afc-kzn@yandex.ru', hours: '09:00–20:00 без выходных',
  address: '420004, Казань, Кировский район, Горьковское шоссе, 28',
  maps: 'https://yandex.ru/maps/-/CXEFnXks', twoGis: 'https://go.2gis.com/WdAGX',
  domains: ['alga-fulfillment.ru', 'algaful.ru'], account: 'https://app.mpfit.ru/',
  contactTitle: 'Связаться с командой', call: 'Позвонить',
  offer: ['Примем и отгрузим', 'ваш товар', 'на маркетплейс', 'за 24 часа'],
  fboNote: 'Для FBO. Срок передачи со склада уточните до поставки. Приёмка маркетплейсом в него не входит.',
  founders: 'Алмаз и Ильнар, основатели АЛГА',
  teamPhoto: '/images/duo.webp', teamSmall: '/images/duo-960.webp',
  actions: { leads: false, chat: false, ai: false, discounts: false },
  warehouse: 'Что выгоднее — собственный склад или фулфилмент?',
  compare: 'Сравнить расходы',
  order: ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S11', 'S12', 'S13', 'S14', 'S15', 'S16', 'S17', 'S18', 'S19', 'S20', 'S21', 'S24', 'S22', 'S23', 'S25', 'S30', 'S31', 'S32'] as const,
};
export const legalLinks = [
  { path: '/privacy', text: 'Политика конфиденциальности' },
  { path: '/consent', text: 'Согласие на обработку ПДн' },
  { path: '/cookies', text: 'Cookie' },
] as const;
export const operator = {name: '', address: '', email: '', confirmed: false};
