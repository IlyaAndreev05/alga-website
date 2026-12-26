import bundleAnalyzer from '@next/bundle-analyzer';
import type { NextConfig } from 'next';
const redirects = [
  ['/articles', '/blog/'],
  ['/articles/kak-vybrat-upakovku', '/blog/packing/'],
  ['/site/a', '/'],
  ['/lk', 'https://app.mpfit.ru/'],
];
const exporting = process.env.STATIC_EXPORT === '1';
const config: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  ...(exporting ? { output: 'export', images: { unoptimized: true } } : {}),
  devIndicators: false,
  trailingSlash: true,
  redirects: exporting
    ? undefined
    : async () =>
        redirects.map(([source, destination]) => ({
          source: source + '/',
          destination,
          permanent: false,
        })),
};
export default bundleAnalyzer({ enabled: process.env.ANALYZE === 'true', openAnalyzer: false })(config);
