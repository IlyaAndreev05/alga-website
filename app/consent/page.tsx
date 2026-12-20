import LegalPage from '@/components/LegalPage';

import { consentPage as page } from '@/config/analyticsLegal';

export const metadata = { title: page.title + ' — АЛГА', description: page.summary };

export default function Consent() {
  return <LegalPage path="/consent" page={page} />;
}
