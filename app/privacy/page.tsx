import LegalPage from '@/components/LegalPage';

import { privacy as page } from '@/config/analyticsLegal';

export const metadata = { title: page.title + ' — АЛГА', description: page.summary };

export default function Privacy() {
  return <LegalPage path="/privacy" page={page} />;
}
