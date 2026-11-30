'use client';

import { useEffect, useRef, useState } from 'react';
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

const POP_MS = 350;

const popStyles = `
@keyframes icon-pop {
  0% { transform: scale(1) rotate(0deg); }
  30% { transform: scale(0.86) rotate(-8deg); }
  65% { transform: scale(1.05) rotate(4deg); }
  100% { transform: scale(1) rotate(0deg); }
}
@keyframes icon-ripple {
  from { opacity: 0.5; transform: scale(0.5); }
  to { opacity: 0; transform: scale(1.3); }
}
.icon-pop { animation: icon-pop ${POP_MS}ms ease-out both; }
.icon-ripple {
  position: absolute;
  inset: 2px;
  border: 1px solid currentColor;
  border-radius: 9999px;
  pointer-events: none;
  animation: icon-ripple ${POP_MS}ms ease-out both;
}
@media (prefers-reduced-motion: reduce) {
  .icon-pop, .icon-ripple { animation: none; }
  .icon-ripple { display: none; }
}
`;

export default function IconButton({
  label,
  children,
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  onClick,
  onPointerDown,
  ...props
}: IconButtonProps) {
  const [pulse, setPulse] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPointer = useRef(0);

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  function play() {
    if (disabled) return;
    if (timer.current !== null) clearTimeout(timer.current);
    setPulse((current) => current + 1);
    timer.current = setTimeout(() => {
      setPulse(0);
      timer.current = null;
    }, POP_MS);
  }

  return (
    <>
      <style href="icon-button-pop" precedence="default">{popStyles}</style>
      <button
        type={type}
        aria-label={label}
        disabled={disabled}
        onClick={(event) => {
          if (Date.now() - lastPointer.current > 120) play();
          onClick?.(event);
        }}
        onPointerDown={(event) => {
          lastPointer.current = Date.now();
          play();
          onPointerDown?.(event);
        }}
        className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-brand-line bg-brand-soft text-brand-ink transition-all duration-200 ease-out enabled:hover:scale-105 enabled:hover:rotate-3 enabled:hover:bg-brand enabled:hover:text-on-brand enabled:active:scale-90 enabled:active:bg-brand-deep motion-reduce:transform-none disabled:cursor-not-allowed disabled:opacity-40 ${sizes[size]} ${className}`}
        {...props}
      >
        {pulse > 0 && <span key={`ripple-${pulse}`} aria-hidden="true" className="icon-ripple" />}
        <span key={`icon-${pulse}`} className={pulse > 0 ? 'icon-pop grid place-items-center' : 'grid place-items-center'}>
          {children}
        </span>
      </button>
    </>
  );
}
