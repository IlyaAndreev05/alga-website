import type { MetadataRoute } from 'next';
import { indexable, absolute } from '@/config/search';
export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  return indexable
    ? { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: absolute('/sitemap.xml') }
    : { rules: { userAgent: '*', disallow: '/' } };
}
