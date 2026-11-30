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

/* Inline line-art glyphs derived from the category wording — no extra props or deps.
   Anything unrecognised falls back to the four-square tile glyph. */
function CategoryGlyph({ id, label }: { id: string; label: string }) {
  const key = `${id} ${label}`.toLocaleLowerCase();

  let glyph = (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" />
    </>
  );

  // "All" and unknown categories keep the four-square grid glyph above.
  if (/coffee|tea|drink|beverage|juice|smoothie/.test(key)) {
    glyph = (
      <>
        <path d="M5 9h11v4.5a5 5 0 0 1-10 0V9Z" />
        <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
        <path d="M8.5 4.5c0 .9.8 1.2.8 2.2M12.5 4.5c0 .9.8 1.2.8 2.2" />
      </>
    );
  } else if (/bread|bakery|bagel|croissant|toast/.test(key)) {
    glyph = (
      <>
        <path d="M4 14c0-3 2.5-5 5.5-5h5c3 0 5.5 2 5.5 5 0 1.6-1.3 3-3 3H7c-1.7 0-3-1.4-3-3Z" />
        <path d="m8 9.5-1.5-3M12 9V5.5M16 9.5l1.5-3" />
      </>
    );
  } else if (/cake|dessert|sweet|pastry/.test(key)) {
    glyph = (
      <>
        <path d="M5 20h14M6.5 20v-7h11v7M6.5 15.5c1.8 0 1.8 1.3 3.6 1.3s1.8-1.3 3.6-1.3 1.8 1.3 3.6 1.3" />
        <path d="M12 10v2.5" />
      </>
    );
  } else if (/soup|salad|bowl|starter|breakfast/.test(key)) {
    glyph = (
      <>
        <path d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z" />
        <path d="M6.5 8c.9-1 1.9-1 2.8 0M12 7c.9-1 1.9-1 2.8 0" />
      </>
    );
  } else if (/burger|main|grill|pizza|pasta|meat/.test(key)) {
    glyph = (
      <>
        <path d="M4.5 11a7.5 7.5 0 0 1 15 0h-15Z" />
        <path d="M3.5 14h17M5.5 18h13a6 6 0 0 1-13 0Z" />
      </>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      {glyph}
    </svg>
  );
}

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
        x: tab.offsetLeft + 10,
        y: tab.offsetTop + tab.offsetHeight - 3,
        width: Math.max(tab.offsetWidth - 20, 16),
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
      className="relative flex flex-wrap items-stretch gap-2 pb-2"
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
            className={`inline-flex min-w-[76px] flex-col items-center gap-1 rounded-tile border px-3 py-2 text-center transition-all duration-200 ease-out active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none ${
              selected
                ? 'border-brand-line bg-brand-soft text-brand-ink shadow-soft'
                : 'border-line bg-surface text-ink-soft hover:border-brand-line hover:bg-brand-soft/60 hover:text-brand-ink'
            }`}
          >
            <CategoryGlyph id={category.id} label={category.label} />
            <span className="flex w-full items-center justify-center gap-1 whitespace-nowrap text-xs font-semibold leading-tight">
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
            </span>
          </button>
        );
      })}
    </div>
  );
}
