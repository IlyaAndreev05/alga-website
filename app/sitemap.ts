import type { MetadataRoute } from 'next';
import { publicPages } from '@/config/publicPages';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map(({ url }) => ({ url }));
}
