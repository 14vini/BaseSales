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
        x: tab.offsetLeft,
        y: tab.offsetTop + tab.offsetHeight - 2,
        width: tab.offsetWidth,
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
      className="relative flex flex-wrap items-center gap-x-2 gap-y-3 pb-2"
    >
      {underline && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-0.5 rounded-full bg-ink transition-[transform,width] duration-[250ms] ease-out motion-reduce:transition-none"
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
            className={`inline-flex items-center rounded-full border px-4 py-2 text-sm transition-colors motion-reduce:transition-none ${
              selected
                ? 'border-ink bg-ink font-semibold text-white shadow-soft'
                : 'border-line bg-surface text-ink-soft hover:border-accent hover:text-ink'
            }`}
          >
            {category.label}
            {count !== undefined && (
              <span
                aria-label={`${count} products`}
                className="ml-1.5 rounded-full border border-current px-1.5 py-0.5 text-[10px] font-semibold leading-none tabular-nums opacity-70"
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
