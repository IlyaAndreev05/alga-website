import { site } from '@/config/site';
import { LinkButton } from './ui/Action';
import type { ComponentProps } from 'react';

/** Falls back to a phone link without JavaScript. */
export function ContactButton(props: Omit<ComponentProps<typeof LinkButton>, 'href' | 'aria-haspopup'>) {
  return <LinkButton {...props} href={site.phoneHref} aria-haspopup="dialog" />;
}
