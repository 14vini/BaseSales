import type { CSSProperties } from 'react';

type SkeletonVariant = 'line' | 'tile' | 'card' | 'row';

type SkeletonProps = {
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number | string;
  className?: string;
};

const heights: Record<SkeletonVariant, string> = {
  line: 'h-3',
  tile: 'h-20',
  card: 'h-24',
  row: 'h-12',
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
      className={`w-full animate-pulse rounded-field bg-surface-soft motion-reduce:animate-none ${heights[variant]} ${className}`}
    />
  );
}
