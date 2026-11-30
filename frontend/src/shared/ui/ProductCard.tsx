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

function initialFor(category: string) {
  return category.trim().charAt(0).toUpperCase() || 'B';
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
    <article className="rounded-card border border-line bg-surface p-1.5 transition-transform duration-300 ease-out hover:-translate-y-0.5">
      <div className="relative flex h-20 items-center justify-center overflow-hidden rounded-tile tile-gradient">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="text-4xl leading-none text-ink/70"
            style={{ fontFamily: 'var(--font-elegant), ui-serif, serif' }}
          >
            {initialFor(product.category)}
          </span>
        )}
        <button
          type="button"
          onClick={onAdd}
          disabled={isOutOfStock}
          aria-label={`Add ${product.name}`}
          className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-ink text-white transition-colors enabled:hover:bg-ink/85 disabled:cursor-not-allowed disabled:bg-surface-soft disabled:text-ink-soft"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="mt-1.5 flex items-baseline justify-between gap-2">
        <h3 className="truncate text-[13px] font-semibold text-ink">{product.name}</h3>
        <span className="shrink-0 text-[13px] font-bold text-ink">{priceLabel}</span>
      </div>

      <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px]">
        <span className="truncate capitalize text-ink-soft">{product.category}</span>
        {isOutOfStock ? (
          <span className="shrink-0 font-semibold text-ink">Out of stock</span>
        ) : lowStock ? (
          <span className="shrink-0 font-semibold text-ink">Low · {product.stockQty}</span>
        ) : null}
      </div>
    </article>
  );
}
