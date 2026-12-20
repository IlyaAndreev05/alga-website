import LegalPage from '@/components/LegalPage';

import { cookies as page } from '@/config/analyticsLegal';

export const metadata = { title: page.title + ' — АЛГА', description: page.summary };

export default function Cookies() {
  return <LegalPage path="/cookies" page={page} />;
}
