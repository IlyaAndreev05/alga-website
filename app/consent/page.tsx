import LegalPage from '@/components/LegalPage';
import { analytics } from '@/config/analytics';
import { site } from '@/config/site';

const page = analytics.documents.consent;
export const metadata = {
  title: `${page.title} — ${site.brand}`,
  description: page.summary,
  referrer: 'no-referrer' as const,
  robots: { index: false, follow: false },
};

export default function Consent() {
  return (
    <LegalPage
      path="/consent"
      page={{ ...page, sources: [...page.sources, { href: `mailto:${site.email}`, text: site.email }] }}
    />
  );
}
