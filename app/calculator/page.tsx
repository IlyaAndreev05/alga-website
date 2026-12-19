import { Calculator } from '@/sections/S08';

export const metadata = {
  title: 'Калькулятор фулфилмента в Казани',
  description: 'Посмотрите на примере, как меняется стоимость упаковки и маркировки за штуку и за партию.',
  alternates: { canonical: '/calculator' },
};

export default async function CalculatorPage({
  searchParams,
}: {
  searchParams: Promise<{ task?: string | string[] }>;
}) {
  const { task } = await searchParams;
  const initial = (Array.isArray(task) ? task[0] : task)?.trim().slice(0, 500);
  return <Calculator key={initial} standalone task={initial} />;
}
