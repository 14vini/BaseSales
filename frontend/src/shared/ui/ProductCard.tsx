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
  imageUrl?: string | null;
  lowStock?: boolean;
  outOfStock?: boolean;
};

function emojiFor(category: string) {
  const value = category.toLowerCase();
  if (value.includes('cake') || value.includes('dessert')) return '🍰';
  if (value.includes('bread') || value.includes('snack')) return '🥖';
  if (value.includes('coffee') || value.includes('drink') || value.includes('tea')) return '☕';
  return '🧁';
}

export default function ProductCard({
  product,
  priceLabel,
  onAdd,
  imageUrl,
  lowStock = false,
  outOfStock,
}: ProductCardProps) {
  const isOutOfStock = outOfStock ?? product.stockQty <= 0;

  return (
    <article className="rounded-card border border-line bg-surface p-2.5 shadow-card">
      <div className="relative flex h-24 items-center justify-center overflow-hidden rounded-tile tile-gradient">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden="true" className="text-4xl drop-shadow-sm">
            {emojiFor(product.category)}
          </span>
        )}
        <button
          type="button"
          onClick={onAdd}
          disabled={isOutOfStock}
          aria-label={`Add ${product.name}`}
          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-accent text-ink shadow-soft transition-colors enabled:hover:bg-accent/90 disabled:cursor-not-allowed disabled:bg-surface-soft disabled:text-ink-soft disabled:shadow-none"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <h3 className="truncate text-sm font-semibold text-ink">{product.name}</h3>
        <span className="shrink-0 text-sm font-bold text-ink">{priceLabel}</span>
      </div>

      <div className="mt-1 flex items-center justify-between gap-2 text-xs">
        <span className="truncate capitalize text-ink-soft">{product.category}</span>
        {isOutOfStock ? (
          <span className="shrink-0 font-semibold text-stock">Out of stock</span>
        ) : lowStock ? (
          <span className="shrink-0 font-semibold text-stock">
            Low stock · {product.stockQty} left
          </span>
        ) : null}
      </div>
    </article>
  );
}
