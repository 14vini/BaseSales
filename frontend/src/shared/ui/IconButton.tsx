import type { ButtonHTMLAttributes, ReactNode } from 'react';

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  children: ReactNode;
  size?: 'sm' | 'md';
};

const sizes = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
};

export default function IconButton({
  label,
  children,
  size = 'md',
  type = 'button',
  className = '',
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={`grid shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition-all duration-200 ease-out hover:scale-105 hover:rotate-3 hover:bg-surface-soft hover:text-ink active:scale-90 motion-reduce:transform-none disabled:cursor-not-allowed disabled:opacity-40 ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
