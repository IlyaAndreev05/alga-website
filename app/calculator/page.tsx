import { metadata } from '@/config/content/page';
import { Suspense } from 'react';
import QueryCalculator from './QueryCalculator';
import { Calculator } from '@/sections/S08';

export default function CalculatorPage() {
  return (
    <Suspense fallback={<Calculator standalone />}>
      <QueryCalculator />
    </Suspense>
  );
}

export { metadata };
