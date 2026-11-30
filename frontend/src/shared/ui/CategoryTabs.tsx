'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import Skeleton from './Skeleton';

export type Category = { id: string; label: string };

export type CategoryTabsProps = {
  categories: Category[];
  activeId: string;
  onChange: (id: string) => void;
  counts?: Record<string, number>;
  /** Underline (default) or brand-soft pills. */
  variant?: 'underline' | 'pill';
  loading?: boolean;
  label?: string;
};

type Underline = { x: number; y: number; width: number };

const skeletonWidths = [96, 124, 88, 112];

export default function CategoryTabs({
  categories,
  activeId,
  onChange,
  counts,
  variant = 'underline',
  loading = false,
  label = 'Product categories',
}: CategoryTabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [underline, setUnderline] = useState<Underline | null>(null);

  useEffect(() => {
    if (loading || variant !== 'underline') {
      setUnderline(null);
      return;
    }
    function measure() {
      const index = categories.findIndex((category) => category.id === activeId);
      const tab = tabRefs.current[index];
      if (!tab) {
        setUnderline(null);
        return;
      }
      setUnderline({
        x: tab.offsetLeft,
        y: tab.offsetTop + tab.offsetHeight - 2,
        width: Math.max(tab.offsetWidth, 12),
      });
    }

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [categories, activeId, loading, variant]);

  if (loading) {
    return (
      <div role="tablist" aria-label={label} aria-busy="true" className="flex flex-wrap items-center gap-2 pb-1.5">
        {skeletonWidths.map((width, index) => (
          <Skeleton
            key={index}
            variant="line"
            width={width}
            height={22}
            className="rounded-chip!"
          />
        ))}
      </div>
    );
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % categories.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + categories.length) % categories.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = categories.length - 1;
    const category = categories[next];
    if (!category) return;
    onChange(category.id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div role="tablist" aria-label={label} className="relative flex flex-wrap items-center gap-2 pb-1.5">
      {variant === 'underline' && underline ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-0.5 rounded-full bg-brand transition-[transform,width] ease-out motion-reduce:transition-none"
          style={
            {
              width: underline.width,
              transform: `translate3d(${underline.x}px, ${underline.y}px, 0)`,
              transitionDuration: 'var(--motion-hover)',
            } as CSSProperties
          }
        />
      ) : null}
      {categories.map((category, index) => {
        const selected = category.id === activeId;
        const count = counts?.[category.id];
        const pill = variant === 'pill';
        return (
          <button
            key={category.id}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(category.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={`inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-chip px-2 py-1.5 text-caption font-semibold leading-none transition-[background-color,color] ease-out focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 motion-reduce:transition-none ${
              selected
                ? pill
                  ? 'bg-brand-soft text-brand-ink'
                  : 'text-brand-ink'
                : 'text-ink-soft hover:bg-surface-soft hover:text-ink'
            }`}
            style={{ transitionDuration: 'var(--motion-hover)' }}
          >
            <span className="truncate">{category.label}</span>
            {count !== undefined ? (
              <span
                aria-label={`${count} products`}
                className={`shrink-0 rounded-chip px-1.5 py-0.5 text-micro leading-none tabular-nums ${
                  selected ? 'bg-brand-soft text-brand-ink' : 'bg-surface-soft text-ink-soft'
                }`}
              >
                {count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
