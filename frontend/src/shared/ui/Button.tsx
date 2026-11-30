import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'accent' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-white shadow-soft hover:bg-ink/90',
  accent: 'bg-ink text-white shadow-soft hover:bg-ink/90',
  outline: 'border border-line bg-surface text-ink hover:bg-surface-soft',
  ghost: 'text-ink-soft hover:bg-surface-soft hover:text-ink',
};

const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-sm',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-field font-semibold transition-all duration-200 ease-out hover:-translate-y-px active:scale-[0.97] motion-reduce:transform-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
