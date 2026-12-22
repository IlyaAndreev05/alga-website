import { site } from '@/config/site';

export default function Direct() {
  return <div className="direct-contact">
    <strong>{site.contactTitle}</strong>
    <a className="btn" href={site.phoneHref}>{site.phone}</a>
    <a href={`mailto:${site.email}`}>{site.email}</a>
    <span>{site.hours}</span>
  </div>;
}
