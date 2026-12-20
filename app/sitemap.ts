import type { MetadataRoute } from 'next';
import { posts } from '@/config/contentBlog';
import { services } from '@/config/content';
import { indexable, siteURL } from '@/config/site';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  const paths = ['/', '/calculator/', '/contacts/', '/blog/', ...Object.keys(services).map(slug => '/' + slug + '/'), ...posts.map(p => '/blog/' + p.slug + '/')];
  return paths.map(path => ({url: new URL(path,siteURL).href}));
}
