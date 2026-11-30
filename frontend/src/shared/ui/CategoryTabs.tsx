'use client';

import { useEffect, useRef, useState } from 'react';

type Category = { id: string; label: string };

type CategoryTabsProps = {
  categories: Category[];
  activeId: string;
  onChange: (id: string) => void;
  counts?: Record<string, number>;
};

type Underline = { x: number; y: number; width: number };

export default function CategoryTabs({
  categories,
  activeId,
  onChange,
  counts,
}: CategoryTabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [underline, setUnderline] = useState<Underline | null>(null);

  useEffect(() => {
    function measure() {
      const index = categories.findIndex((category) => category.id === activeId);
      const tab = tabRefs.current[index];
      if (!tab) {
        setUnderline(null);
        return;
      }
      setUnderline({
        x: tab.offsetLeft + 8,
        y: tab.offsetTop + tab.offsetHeight - 2,
        width: Math.max(tab.offsetWidth - 16, 12),
      });
    }

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [categories, activeId]);

  return (
    <div
      role="tablist"
      aria-label="Product categories"
      className="relative flex flex-wrap items-center gap-1.5 pb-1.5"
    >
      {underline && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-0.5 rounded-full bg-brand transition-[transform,width] duration-[250ms] ease-out motion-reduce:transition-none"
          style={{
            width: underline.width,
            transform: `translate3d(${underline.x}px, ${underline.y}px, 0)`,
          }}
        />
      )}
      {categories.map((category, index) => {
        const selected = category.id === activeId;
        const count = counts?.[category.id];
        return (
          <button
            key={category.id}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(category.id)}
            className={`inline-flex max-w-full items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold leading-none transition-colors motion-reduce:transition-none ${
              selected
                ? 'bg-brand-soft text-brand-ink'
                : 'text-ink-soft hover:bg-brand-soft/60 hover:text-brand-ink'
            }`}
          >
            <span className="truncate">{category.label}</span>
            {count !== undefined && (
              <span
                aria-label={`${count} products`}
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none tabular-nums ${
                  selected ? 'bg-surface text-brand-ink' : 'bg-surface-soft text-ink-soft'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
