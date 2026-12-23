'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';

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

/* Add affordance is a primary action, so its ring follows brand — not status success. */
const ringStyle = {
  '--add-ring': 'color-mix(in oklab, var(--color-brand, var(--color-ink)) 32%, transparent)',
} as CSSProperties;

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
    <article className="flex h-52 min-w-0 flex-col overflow-hidden rounded-card border border-line bg-surface shadow-1 transition duration-200 hover:-translate-y-0.5 hover:shadow-2 active:translate-y-0 motion-reduce:transform-none">
      <div className="tile-gradient relative grid h-24 shrink-0 place-items-center overflow-hidden">
        {imageFailed ? (
          <span
            aria-hidden="true"
            className="text-display leading-none text-ink/70"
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
          style={ringStyle}
          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-brand text-on-brand ring-0 ring-[var(--add-ring)] transition-all duration-200 ease-out enabled:hover:bg-brand-hover enabled:hover:ring-[3px] enabled:active:scale-90 enabled:active:ring-4 disabled:cursor-not-allowed disabled:bg-surface-soft disabled:text-ink-soft motion-reduce:transform-none"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 h-[2.25rem] shrink-0 text-caption font-semibold leading-snug text-ink">
          {product.name}
        </h3>
        <div className="mt-auto space-y-1">
          <span className="block text-caption font-bold text-ink tabular-nums">{priceLabel}</span>
          <div className="flex items-center justify-between gap-2 text-micro font-normal tracking-normal text-ink-soft">
            <span className="truncate capitalize">{product.category}</span>
            {isOutOfStock ? (
              <span className="shrink-0">Out of stock</span>
            ) : lowStock ? (
              <span className="shrink-0">Low · {product.stockQty}</span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
