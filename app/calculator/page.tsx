import { metadata } from '@/config/content/page';
import { Suspense } from 'react';
import QueryCalculator from './QueryCalculator';
import { Calculator } from '@/sections/S08';

export default function CalculatorPage() {
  return (
    <Suspense
      fallback={
        <div inert aria-busy="true">
          <Calculator standalone />
        </div>
      }
    >
      <QueryCalculator />
    </Suspense>
  );
}

export { metadata };
