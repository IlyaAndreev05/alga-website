import type { MetadataRoute } from 'next';
import { posts } from '@/config/blog';
import { absolute } from '@/config/search';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '/',
    '/calculator/',
    '/contacts/',
    '/documents/',
    '/fbo/',
    '/fbs/',
    '/packing/',
    '/storage/',
    '/partners/',
    '/prices/',
    '/warehouse-costs/',
    '/blog/',
    ...posts.map((p) => '/blog/' + p.slug + '/'),
  ].map((route) => ({ url: absolute(route) }));
}
