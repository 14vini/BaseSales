'use client';

type Category = { id: string; label: string };

type CategoryTabsProps = {
  categories: Category[];
  activeId: string;
  onChange: (id: string) => void;
};

export default function CategoryTabs({
  categories,
  activeId,
  onChange,
}: CategoryTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Product categories"
      className="flex flex-wrap items-center gap-2"
    >
      {categories.map((category) => {
        const selected = category.id === activeId;
        return (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(category.id)}
            className={`rounded-full border px-4 py-2 text-sm transition-colors ${
              selected
                ? 'border-ink bg-ink font-semibold text-white shadow-soft'
                : 'border-line bg-surface text-ink-soft hover:border-accent hover:text-ink'
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
