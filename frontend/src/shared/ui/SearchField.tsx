import type { InputHTMLAttributes, Ref } from 'react';

type SearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label?: string;
  ref?: Ref<HTMLInputElement>;
  loading?: boolean;
};

function Spinner() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4 shrink-0 animate-spin text-brand">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function SearchField({
  label = 'Search',
  placeholder = 'Search for coffee, food etc',
  className = '',
  ref,
  loading = false,
  disabled,
  ...props
}: SearchFieldProps) {
  return (
    <label
      className={`flex h-10 min-w-0 items-center gap-2 rounded-field border border-line-strong bg-surface px-4 transition-[border-color,box-shadow,background-color] duration-[var(--motion-hover)] ease-out hover:border-[var(--color-text-tertiary)] focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand-soft ${disabled ? 'bg-surface-soft' : ''} ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-4 w-4 shrink-0 text-ink-soft"
      >
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4 4" strokeLinecap="round" />
      </svg>
      <input
        ref={ref}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        disabled={disabled}
        className="h-full w-full min-w-0 bg-transparent text-body text-ink outline-none placeholder:text-[var(--color-text-tertiary)] disabled:cursor-not-allowed disabled:text-[var(--color-text-tertiary)]"
        {...props}
      />
      {loading ? <Spinner /> : null}
    </label>
  );
}
