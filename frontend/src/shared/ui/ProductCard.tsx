'use client';

type Product = {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  stockQty: number;
};

type ProductCardProps = {
  product: Product;
  priceLabel: string;
  onAdd: () => void;
};

function emojiFor(category: string) {
  const value = category.toLowerCase();
  if (value.includes('cake') || value.includes('dessert')) return '🍰';
  if (value.includes('bread') || value.includes('snack')) return '🥖';
  if (value.includes('coffee') || value.includes('drink') || value.includes('tea')) return '☕';
  return '🧁';
}

export default function ProductCard({ product, priceLabel, onAdd }: ProductCardProps) {
  const lowStock = product.stockQty <= 2;

  return (
    <article className="rounded-card border border-line bg-surface p-3 shadow-card">
      <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-tile tile-gradient">
        <span aria-hidden="true" className="text-5xl drop-shadow-sm">
          {emojiFor(product.category)}
        </span>
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Add ${product.name}`}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-accent text-ink shadow-soft transition-colors hover:bg-accent/90"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <h3 className="truncate font-semibold text-ink">{product.name}</h3>
        <span className="shrink-0 font-bold text-ink">{priceLabel}</span>
      </div>

      <div className="mt-1 flex items-center justify-between gap-2 text-xs">
        <span className="truncate capitalize text-ink-soft">{product.category}</span>
        {lowStock && (
          <span className="shrink-0 font-semibold text-stock">
            Low stock · {product.stockQty} left
          </span>
        )}
      </div>
    </article>
  );
}
