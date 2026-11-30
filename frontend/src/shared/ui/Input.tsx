'use client';

import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, Ref } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  /** Quiet helper text shown below the field. */
  hint?: string;
  /** Message (or true) marks the field invalid and shows the danger helper. */
  error?: string | boolean;
  loading?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** Applied to the wrapper rather than the input. */
  containerClassName?: string;
  ref?: Ref<HTMLInputElement>;
};

function Spinner() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4 shrink-0 animate-spin text-brand">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Input({
  label,
  hint,
  error,
  loading = false,
  prefix,
  suffix,
  containerClassName = '',
  className = '',
  disabled = false,
  ref,
  id,
  'aria-describedby': describedBy,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const invalid = Boolean(error);
  const message = typeof error === 'string' ? error : hint;
  const helperIds = [describedBy, message ? helperId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`min-w-0 ${containerClassName}`}>
      {label ? (
        <label htmlFor={inputId} className="mb-1 block text-caption text-ink-soft">
          {label}
        </label>
      ) : null}
      <div
        className={`flex h-10 items-center gap-2 rounded-field border bg-surface px-3 transition-[border-color,box-shadow,background-color] duration-[var(--motion-hover)] ease-out hover:border-[var(--color-text-tertiary)] focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand-soft ${invalid ? 'border-danger hover:border-danger focus-within:border-danger' : 'border-line-strong'} ${disabled ? 'bg-surface-soft hover:border-line focus-within:border-line focus-within:ring-0' : ''}`}
      >
        {prefix ? <span className="shrink-0 text-ink-soft">{prefix}</span> : null}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled || loading}
          aria-invalid={invalid || undefined}
          aria-describedby={helperIds}
          className={`h-full w-full min-w-0 bg-transparent text-body text-ink outline-none placeholder:text-[var(--color-text-tertiary)] disabled:cursor-not-allowed disabled:text-[var(--color-text-tertiary)] ${className}`}
          {...props}
        />
        {loading ? <Spinner /> : suffix ? <span className="shrink-0 text-ink-soft">{suffix}</span> : null}
      </div>
      {message ? (
        <p id={helperId} className={`mt-[5px] text-caption ${invalid ? 'text-danger' : 'text-ink-soft'}`}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
