'use client';

import IconButton from './IconButton';

type QtyStepperProps = {
  value: number;
  onChange: (value: number) => void;
  max: number;
  label?: string;
};

export default function QtyStepper({
  value,
  onChange,
  max,
  label = 'Quantity',
}: QtyStepperProps) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <IconButton
        size="sm"
        label={`Decrease ${label}`}
        disabled={value <= 0}
        onClick={() => onChange(Math.max(0, value - 1))}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
          <path d="M5 12h14" strokeLinecap="round" />
        </svg>
      </IconButton>
      <span aria-live="polite" className="min-w-5 text-center text-body-strong text-ink tabular-nums">
        {value}
      </span>
      <IconButton
        size="sm"
        label={`Increase ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
        </svg>
      </IconButton>
    </div>
  );
}
