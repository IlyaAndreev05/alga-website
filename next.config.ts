import bundleAnalyzer from '@next/bundle-analyzer';
import type { NextConfig } from 'next';
import { indexable } from './config/indexing';
const redirects = [
  ['/articles', '/blog/'],
  ['/articles/kak-vybrat-upakovku', '/blog/packing/'],
  ['/site/a', '/'],
  ['/lk', 'https://app.mpfit.ru/'],
];
const exporting = process.env.STATIC_EXPORT === '1';
const config: NextConfig = {
  env: { NEXT_PUBLIC_ALGA_METRIKA: indexable ? '1' : '0' },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  ...(exporting ? { output: 'export', images: { unoptimized: true } } : {}),
  devIndicators: false,
  trailingSlash: true,
  poweredByHeader: false,
  headers: exporting
    ? undefined
    : async () => [
        {
          source: '/:path*',
          headers: [
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
            { key: 'Referrer-Policy', value: 'no-referrer' },
            { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
            ...(indexable ? [] : [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]),
          ],
        },
      ],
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
