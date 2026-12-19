'use client';

import { useSearchParams } from 'next/navigation';
import { Calculator } from '@/sections/S08';

export default function QueryCalculator() {
  const query = useSearchParams();
  const task = query.get('task')?.trim().slice(0, 500);
  const short = task?.toUpperCase();
  const onlyScheme = short === 'FBO' || short === 'FBS';
  const selection = onlyScheme ? short : query.get('scheme')?.toUpperCase();
  const initialScheme = selection === 'FBS' ? 'FBS' : 'FBO';
  return (
    <Calculator
      key={initialScheme + ':' + (task ?? '')}
      standalone
      initialScheme={initialScheme}
      task={onlyScheme ? '' : task}
    />
  );
}
