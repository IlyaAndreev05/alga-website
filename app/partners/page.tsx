import LeadForm from '@/components/LeadForm';
import { site } from '@/config/site';

export const metadata = { title: 'Для партнёров — АЛГА' };

export default function PartnersPage() {
  return <section className="wrap" style={{ paddingBlock: 'clamp(3rem, 8vw, 6.25rem)' }}>
    <h1>Для партнёров</h1>
    <p>Приглашаем к сотрудничеству партнёров, которые рекомендуют АЛГА клиентам.</p>
    <p>За привлечённых клиентов — вознаграждение на выбор: 10% от чека в течение 3 месяцев или 3% от чека в течение 6 месяцев. Порядок выплат согласовывается индивидуально.</p>
    <p>Обсудить сотрудничество: <a href={site.phoneHref}>{site.phone}</a>, <a href={`mailto:${site.email}`}>{site.email}</a>. На связи {site.hours} по Москве.</p>
    <div style={{ maxWidth: 480, marginTop: 32 }}><LeadForm source="partners" /></div>
  </section>;
}
