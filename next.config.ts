import type { NextConfig } from 'next';
const redirects = [
  ['/articles', '/blog/'],
  ['/articles/kak-vybrat-upakovku', '/blog/packing/'],
  ['/site/a', '/'],
  ['/lk', 'https://app.mpfit.ru/'],
];
const config: NextConfig = {
  devIndicators: false,
  trailingSlash: true,
  async redirects() {
    return redirects.map(([source, destination]) => ({
      source: source + '/',
      destination,
      permanent: false,
    }));
  },
};
export default config;
