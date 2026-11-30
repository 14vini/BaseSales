import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'accent' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const sheenStyles = `
@keyframes button-sheen {
  from { transform: translateX(-120%) skewX(-12deg); }
  to { transform: translateX(120%) skewX(-12deg); }
}
.btn-sheen::after {
  content: "";
  position: absolute;
  inset: -35% -25%;
  z-index: -1;
  pointer-events: none;
  background: linear-gradient(100deg, transparent 40%, color-mix(in oklab, currentColor 16%, transparent) 50%, transparent 60%);
  transform: translateX(-120%) skewX(-12deg);
}
.btn-sheen:hover::after { animation: button-sheen 700ms ease-out; }
@media (prefers-reduced-motion: reduce) {
  .btn-sheen:hover::after { animation: none; }
}
`;

const variants: Record<Variant, string> = {
  /* Steel carries primary/accent actions; outline borrows its fine rim while
     ghost stays neutral. Brand green remains for active states elsewhere. */
  primary: 'btn-sheen metal-surface relative isolate overflow-hidden',
  accent: 'btn-sheen metal-surface relative isolate overflow-hidden',
  outline: 'metal-rim border bg-surface text-ink hover:bg-surface-soft',
  ghost: 'text-ink-soft hover:bg-brand-soft hover:text-brand-ink',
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
    <>
      <style href="button-sheen" precedence="default">{sheenStyles}</style>
      <button
        type={type}
        className={`inline-flex items-center justify-center gap-2 rounded-field font-semibold transition-all duration-200 ease-out hover:-translate-y-px active:scale-[0.97] motion-reduce:transform-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      />
    </>
  );
}
