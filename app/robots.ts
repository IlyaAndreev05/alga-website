import type { MetadataRoute } from 'next';
import { indexable, siteURL } from '@/config/site';
export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  return indexable
    ? {rules:{userAgent:'*',allow:'/'},sitemap:new URL('/sitemap.xml',siteURL).href}
    : {rules:{userAgent:'*',disallow:'/'}};
}
