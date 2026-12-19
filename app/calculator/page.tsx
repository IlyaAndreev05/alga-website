import { Calculator } from '@/sections/S08';

export const metadata = {
  title: 'Калькулятор фулфилмента в Казани',
  description:
    'Рассчитайте стоимость фулфилмента в Казани по тарифам FBO и FBS. Выберите объём, упаковку и доставку.',
  alternates: { canonical: '/calculator' },
};

export default async function CalculatorPage({
  searchParams,
}: {
  searchParams: Promise<{ task?: string | string[]; scheme?: string | string[] }>;
}) {
  const { task, scheme } = await searchParams;
  const initial = (Array.isArray(task) ? task[0] : task)?.trim().slice(0, 500);
  const short = initial?.toUpperCase();
  const onlyScheme = short === 'FBO' || short === 'FBS';
  const selection = onlyScheme ? short : (Array.isArray(scheme) ? scheme[0] : scheme)?.toUpperCase();
  const initialScheme = selection === 'FBS' ? 'FBS' : 'FBO';
  return (
    <Calculator
      key={initialScheme + ':' + (initial ?? '')}
      standalone
      initialScheme={initialScheme}
      task={onlyScheme ? '' : initial}
    />
  );
}
