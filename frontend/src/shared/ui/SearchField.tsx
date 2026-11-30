import type { InputHTMLAttributes } from 'react';

type SearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label?: string;
};

export default function SearchField({
  label = 'Search',
  placeholder = 'Search for coffee, food etc',
  className = '',
  ...props
}: SearchFieldProps) {
  return (
    <label className={`flex min-w-0 items-center gap-3 rounded-field border border-line bg-surface px-4 shadow-soft focus-within:border-accent ${className}`}>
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
        type="search"
        aria-label={label}
        placeholder={placeholder}
        className="h-11 w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-ink-soft/70"
        {...props}
      />
    </label>
  );
}
