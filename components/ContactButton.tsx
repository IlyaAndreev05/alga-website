import { site } from '@/config/site';
import { LinkButton } from './ui/Action';
import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<typeof LinkButton>, 'href' | 'aria-haspopup'> & {
  fallbackHref?: string;
};

/** Opens the shared contact dialog when available; the link works without it. */
export function ContactButton({ fallbackHref = site.phoneHref, ...props }: Props) {
  return <LinkButton {...props} href={fallbackHref} aria-haspopup="dialog" data-lead-dialog="" />;
}
