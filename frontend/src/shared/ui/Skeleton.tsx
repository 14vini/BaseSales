import type { CSSProperties } from 'react';

type SkeletonVariant = 'line' | 'tile' | 'card' | 'row';

type SkeletonProps = {
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number | string;
  className?: string;
};

/* Denser rhythm for list rows and tiles; tokens live in globals.css (.skeleton). */
const heights: Record<SkeletonVariant, string> = {
  line: 'h-3',
  tile: 'h-16',
  card: 'h-20',
  row: 'h-10',
};

export default function Skeleton({
  variant = 'line',
  width,
  height,
  className = '',
}: SkeletonProps) {
  const style: CSSProperties = { width, height };

  return (
    <div
      aria-hidden="true"
      style={style}
      className={`skeleton w-full ${heights[variant]} ${className}`}
    />
  );
}
