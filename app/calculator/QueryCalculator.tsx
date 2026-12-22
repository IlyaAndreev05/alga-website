'use client';

import { useSearchParams } from 'next/navigation';
import { Calculator } from '@/sections/S08';

export default function QueryCalculator() {
  const query = useSearchParams();
  const initialScheme = query.get('scheme')?.toUpperCase() === 'FBS' ? 'FBS' : 'FBO';
  return <Calculator key={initialScheme} standalone initialScheme={initialScheme} />;
}
