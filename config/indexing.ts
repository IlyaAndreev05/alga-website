const production = 'https://alga-fulfillment.ru';
export const origin = new URL(
  process.env.SITE_URL || (process.env.NODE_ENV === 'production' ? production : 'http://localhost:3000'),
);
export const indexable = origin.origin === production && process.env.SITE_INDEXING !== '0';
