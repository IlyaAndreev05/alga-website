import { publicPath } from '@/lib/paths';
export const origin = new URL(process.env.SITE_URL || 'http://localhost:3000');
export const indexable = process.env.SITE_INDEXING === '1' && origin.protocol === 'https:';
export const absolute = (route: string) => new URL(publicPath(route), origin).href;
