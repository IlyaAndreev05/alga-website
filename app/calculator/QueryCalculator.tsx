'use client';

import { useSearchParams } from 'next/navigation';
import { Calculator } from '@/sections/S08';

export default function QueryCalculator() {
  const query = useSearchParams();
  const scheme = query.get('scheme')?.toUpperCase() === 'FBS' ? 'FBS' : 'FBO';
  const preset = query.get('service');
  const service = preset === 'storage' || preset === 'packing' ? preset : undefined;
  return <Calculator key={scheme + (service ?? '')} standalone initialScheme={scheme} service={service} />;
}
