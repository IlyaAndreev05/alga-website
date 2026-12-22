const phone = '+7 905 372-54-65';

export const site = {
  brand: 'АЛГА',
  descriptor: 'ФУЛФИЛМЕНТ',
  phone,
  phoneHref: `tel:${phone.replace(/[^\d+]/g, '')}`,
  email: 'afc-kzn@yandex.ru',
  address: 'Казань, Горьковское шоссе, 28',
  hours: '09:00–20:00, без выходных',
  website: 'https://alga-fulfillment.ru/',
  account: 'https://app.mpfit.ru/',
};

export const legalLinks = [
  { path: '/privacy', text: 'Политика конфиденциальности' },
  { path: '/consent', text: 'Согласие на обработку ПДн' },
  { path: '/cookies', text: 'Cookie' },
] as const;

// Replace all temporary details before enabling collection of personal data.
export const operator = {
  name: 'ООО «РОГА И КОПЫТА»',
  address: '',
  email: '',
  confirmed: false,
};

export const metrikaId = 115217323;
