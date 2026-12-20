import S07 from '@/sections/S07';
import { Suspense } from 'react';
import QueryCalculator from './QueryCalculator';
import { Calculator } from '@/sections/S08';

export const metadata = {
  title: 'Калькулятор фулфилмента в Казани',
  description:
    'Рассчитайте стоимость фулфилмента в Казани по тарифам FBO и FBS. Выберите объём, упаковку и доставку.',
  alternates: { canonical: '/calculator' },
};

export default function CalculatorPage() {
  return (
    <>
      <Suspense fallback={<Calculator standalone />}>
        <QueryCalculator />
      </Suspense>
      <S07 />
    </>
  );
}
