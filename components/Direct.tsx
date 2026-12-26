import s from './Direct.module.css';
import { LinkButton } from '@/components/ui/Action';
import { site } from '@/config/site';

export default function Direct({ card = false }: { card?: boolean }) {
  return (
    <div className={card ? [s.details, s.card].join(' ') : s.details}>
      <strong>{site.contactTitle}</strong>
      <LinkButton href={site.phoneHref}>{site.phone}</LinkButton>
      <a href={`mailto:${site.email}`}>{site.email}</a>
      <span>{site.maxContact}</span>
      <span>{site.hours}</span>
    </div>
  );
}
