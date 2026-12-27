import { TariffEditor } from '@/components/TariffEditor';

export const metadata = { title: 'Редактор тарифов АЛГА', robots: { index: false, follow: false } };

export default function Page() {
  return <TariffEditor />;
}
