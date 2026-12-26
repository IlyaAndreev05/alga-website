import s from './SegmentedControl.module.css';

type Props<Value extends string> = {
  name: string;
  label: string;
  options: readonly { value: Value; label: string; disabled?: boolean }[];
  value: Value;
  onChange: (value: Value) => void;
};

export function SegmentedControl<Value extends string>({
  name,
  label,
  options,
  value,
  onChange,
}: Props<Value>) {
  return (
    <div role="radiogroup" aria-label={label} className={s.schemes}>
      {options.map((option) => (
        <label key={option.value} className={s.scheme}>
          <input
            className="ym-disable-keys"
            id={name + '-' + option.value}
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
