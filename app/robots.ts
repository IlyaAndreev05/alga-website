import type { MetadataRoute } from 'next';
import { indexable, absolute } from '@/config/search';
import { publicPath } from '@/lib/paths';
export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  return indexable
    ? {
        rules: { userAgent: '*', allow: publicPath('/'), disallow: publicPath('/api/') },
        sitemap: absolute('/sitemap.xml'),
      }
    : { rules: { userAgent: '*', disallow: '/' } };
}
