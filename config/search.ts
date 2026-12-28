import type { Metadata } from 'next';
import { site } from './site';
import { origin } from './indexing';
import { publicPath } from '@/lib/paths';

export { origin, indexable } from './indexing';
export const absolute = (route: string) => new URL(publicPath(route), origin).href;

export function pageMetadata(
  route: string,
  title: string,
  description: string,
  articlePhoto?: string,
): Metadata {
  const url = absolute(route);
  const images = [absolute('/images/' + (articlePhoto ?? 'warehouse') + '.webp')];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: articlePhoto ? 'article' : 'website',
      siteName: site.brand,
      locale: 'ru_RU',
      title,
      description,
      url,
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
