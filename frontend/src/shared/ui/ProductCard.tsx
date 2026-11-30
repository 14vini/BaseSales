'use client';

import { useState } from 'react';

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

function placeholderFor(category: string) {
  const key = category.trim().toLocaleLowerCase();
  const known = ['cakes', 'breads', 'coffee', 'other'];
  return `/products/${known.includes(key) ? key : 'other'}.svg`;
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
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = imageUrl || placeholderFor(product.category);

  return (
    <article className="rounded-card border border-line bg-surface p-1.5">
      <div className="relative flex h-20 items-center justify-center overflow-hidden rounded-tile tile-gradient">
        {imageFailed ? (
          <span
            aria-hidden="true"
            className="text-4xl leading-none text-ink/70"
            style={{ fontFamily: 'var(--font-elegant), ui-serif, serif' }}
          >
            {initialFor(product.category)}
          </span>
        ) : (
          <img
            src={imageSrc}
            alt={product.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        )}
        <button
          type="button"
          onClick={onAdd}
          disabled={isOutOfStock}
          aria-label={`Add ${product.name}`}
          className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-ink text-white enabled:hover:bg-ink/85 disabled:cursor-not-allowed disabled:bg-surface-soft disabled:text-ink-soft"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="mt-1.5 flex items-baseline justify-between gap-2">
        <h3 className="line-clamp-2 min-w-0 text-[13px] font-semibold text-ink">{product.name}</h3>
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
