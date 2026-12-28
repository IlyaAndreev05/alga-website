'use client';
import { useId, useState, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { InputControl } from './FormField';
import { matchesService } from '@/lib/serviceSearch';
import s from './SearchField.module.css';
type Option = { value: string; label: string };
export function SearchField({
  label,
  value,
  options,
  onChange,
  fieldClassName = '',
  placeholder = 'Выберите вариант',
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (v: string) => void;
  fieldClassName?: string;
  placeholder?: string;
}) {
  const id = useId(),
    list = id + '-list';
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const open = query !== null;
  const selected = options.find((o) => o.value === value)?.label ?? '';
  const matches = options.filter((o) => matchesService(query ?? '', o.label));
  function start() {
    if (!open) {
      setQuery('');
      setActive(-1);
    }
  }
  function choose(o: Option) {
    onChange(o.value);
    setQuery(null);
  }
  return (
    <div className={'form-field ' + fieldClassName}>
      <label htmlFor={id}>{label}</label>
      <div className={s.control}>
        <InputControl
          id={id}
          role="combobox"
          autoComplete="off"
          className="ym-disable-keys"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={open ? list : undefined}
          aria-activedescendant={open && matches[active] ? list + active : undefined}
          placeholder={open ? selected || 'Поиск…' : placeholder}
          value={query ?? selected}
          onFocus={start}
          onClick={start}
          onBlur={() => setQuery(null)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && open) {
              e.preventDefault();
              e.stopPropagation();
              setQuery(null);
            }
            if (e.key === 'Enter' && open) {
              e.preventDefault();
              if (matches[active]) choose(matches[active]);
            }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              if (!open) {
                start();
                return;
              }
              if (!matches.length) return;
              const from = active < 0 && e.key === 'ArrowUp' ? 0 : active;
              const next = (from + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
              setActive(next);
              box.current?.children[next]?.scrollIntoView({ block: 'nearest' });
            }
          }}
        />
        <ChevronDown aria-hidden size={20} />
        {open && (
          <div
            ref={box}
            id={list}
            role="listbox"
            aria-label={label}
            className={s.list}
            onMouseDown={(e) => e.preventDefault()}
            onMouseLeave={() => setActive(-1)}
          >
            {matches.map((o, i) => (
              <div
                key={o.value}
                role="option"
                id={list + i}
                aria-selected={value === o.value}
                data-active={active === i}
                onMouseMove={() => setActive(i)}
                onClick={() => choose(o)}
              >
                {o.label}
              </div>
            ))}
            {!matches.length && <div role="status">Ничего не найдено</div>}
          </div>
        )}
      </div>
    </div>
  );
}
