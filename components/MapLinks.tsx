import { ArrowUpRight } from 'lucide-react';
import { arrival } from '@/config/navigation';
import { site } from '@/config/site';
import { LinkButton } from './ui/Action';
import s from './MapLinks.module.css';

export function MapLinks() {
  return (
    <nav className={s.links} aria-label={arrival.maps}>
      {[
        [site.maps, arrival.yandex],
        [site.twoGis, arrival.twoGis],
        [site.avito, 'Авито'],
        [site.max, 'MAX'],
      ].map(([url, label]) => (
        <LinkButton key={url} variant="light" href={url} rel="noreferrer">
          {label} <ArrowUpRight aria-hidden size="var(--icon-sm)" />
        </LinkButton>
      ))}
    </nav>
  );
}
