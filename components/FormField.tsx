'use client';

import { useId, useState, type ComponentProps, type ReactNode } from 'react';
/** Native controls remain fully controlled by their callers. */
export function InputControl({ className, ...props }: ComponentProps<'input'>) {
  return <input {...props} className={['form-control', className].filter(Boolean).join(' ')} />;
}

export function SelectControl({ className, ...props }: ComponentProps<'select'>) {
  return <select {...props} className={['form-control', className].filter(Boolean).join(' ')} />;
}


type InputFieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  id?: string;
  label: ReactNode;
  error?: string;
  help?: ReactNode;
  fieldClassName?: string;
  nativeValidation?: boolean;
};

/** Presentation and accessible associations only; validation belongs to the caller. */
export function InputField({ id: suppliedId, label, error, help, fieldClassName, required, className, nativeValidation = false, onInvalid, onInput, 'aria-describedby': describedBy, ...input }: InputFieldProps) {
  const generatedId = useId();
  const [nativeError, setNativeError] = useState('');
  const fieldError = error || nativeError;
  const id = suppliedId || generatedId;
  const descriptions = [describedBy, help ? `${id}-help` : undefined, fieldError ? `${id}-error` : undefined].filter(Boolean).join(' ') || undefined;
  return <div className={['form-field', fieldClassName].filter(Boolean).join(' ')}>
    <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
    <InputControl {...input} id={id} required={required} className={className} aria-invalid={fieldError ? true : input['aria-invalid']} aria-describedby={descriptions} onInvalid={(event) => { if (nativeValidation) setNativeError(event.currentTarget.validationMessage); onInvalid?.(event); }} onInput={(event) => { if (nativeValidation && nativeError) setNativeError(event.currentTarget.validationMessage); onInput?.(event); }} />
    {help && <p className="form-field-help" id={`${id}-help`}>{help}</p>}
    {fieldError && <p className="form-field-error" id={`${id}-error`}>{fieldError}</p>}
  </div>;
}
