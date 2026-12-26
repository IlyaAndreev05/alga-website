import type { ReactNode } from 'react';
import { Button } from './Action';

type Props = {
  className?: string;
  label: string;
  options: readonly string[];
  value: number;
  onChange: (index: number) => void;
  controls?: string;
  children?: ReactNode;
  icons?: readonly ReactNode[];
  suffix?: ReactNode;
};

/** Buttons for switching local content. Form data uses SegmentedControl instead. */
export function ChoiceGroup({
  className,
  label,
  options,
  value,
  onChange,
  controls,
  children,
  icons,
  suffix,
}: Props) {
  return (
    <div className={className} role="group" aria-label={label}>
      {children}
      {options.map((name, index) => (
        <Button
          variant="plain"
          key={name}
          aria-controls={controls}
          aria-pressed={index === value}
          onClick={() => onChange(index)}
        >
          {icons?.[index]}
          {name}
          {suffix}
        </Button>
      ))}
    </div>
  );
}
