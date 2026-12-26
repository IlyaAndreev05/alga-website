'use client';

import { useId, type ComponentProps, type ReactNode } from 'react';
// Filter the resulting value so paste, drag-and-drop and typing behave alike.
export function InputControl({ className, onChange, ...props }: ComponentProps<'input'>) {
  const pattern =
    props.inputMode === 'numeric' ? /[^0-9]/g : props.inputMode === 'decimal' ? /[^0-9.,-]/g : null;
  return (
    <input
      {...props}
      className={['form-control', className].filter(Boolean).join(' ')}
      onChange={(event) => {
        const field = event.currentTarget;
        if (pattern) {
          const clean = field.value.replace(pattern, '');
          if (clean !== field.value) {
            const caret = field.value
              .slice(0, field.selectionStart ?? field.value.length)
              .replace(pattern, '').length;
            field.value = clean;
            if (field.selectionStart !== null) field.setSelectionRange(caret, caret);
          }
        }
        onChange?.(event);
      }}
    />
  );
}

export function SelectControl({ className, ...props }: ComponentProps<'select'>) {
  return <select {...props} className={['form-control', className].filter(Boolean).join(' ')} />;
}

export function RequiredMark() {
  return (
    <span aria-hidden="true" className="form-required">
      *
    </span>
  );
}

type InputFieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  id?: string;
  label: ReactNode;
  error?: string;
  help?: ReactNode;
  fieldClassName?: string;
};

/** Presentation and accessible associations only; validation belongs to the caller. */
export function InputField({
  id: suppliedId,
  label,
  error,
  help,
  fieldClassName,
  required,
  className,
  'aria-describedby': describedBy,
  ...input
}: InputFieldProps) {
  const generatedId = useId();
  const id = suppliedId || generatedId;
  const descriptions =
    [describedBy, help ? `${id}-help` : undefined, error ? `${id}-error` : undefined]
      .filter(Boolean)
      .join(' ') || undefined;
  return (
    <div className={['form-field', fieldClassName].filter(Boolean).join(' ')}>
      <label htmlFor={id}>
        {label}
        {required && (
          <>
            {' '}
            <RequiredMark />
          </>
        )}
      </label>
      <InputControl
        {...input}
        id={id}
        required={required}
        className={className}
        aria-invalid={error ? true : input['aria-invalid']}
        aria-describedby={descriptions}
      />
      {help && (
        <p className="form-field-help" id={`${id}-help`}>
          {help}
        </p>
      )}
      {error && (
        <p className="form-field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

type SummaryProps = {
  errors: Record<string, string>;
  prefix: string;
  className?: string;
  title?: string;
};

export function FormErrors({ errors, prefix, className, title = 'Проверьте поля формы' }: SummaryProps) {
  const entries = Object.entries(errors);
  if (!entries.length) return null;
  return (
    <div className={['form-errors', className].filter(Boolean).join(' ')} role="alert">
      <strong>{title}</strong>
      <ul>
        {entries.map(([key, message]) => (
          <li key={key}>
            <a
              href={`#${prefix}-${key}`}
              onClick={(event) => {
                const field = document.getElementById(`${prefix}-${key}`);
                if (!field) return;
                event.preventDefault();
                const details = field.closest('details');
                if (details) details.open = true;
                field.focus({ preventScroll: true });
                field.scrollIntoView({ block: 'center' });
              }}
            >
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
