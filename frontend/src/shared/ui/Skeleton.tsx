import type { CSSProperties } from 'react';

export type SkeletonVariant = 'line' | 'tile' | 'card' | 'row';

type SkeletonProps = {
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number | string;
  className?: string;
  /**
   * True when this skeleton is itself a loading region (sets role=status and
   * aria-busy). Otherwise the shape is purely decorative and aria-hidden.
   * Parent containers can still mark themselves aria-busy as usual.
   */
  busy?: boolean;
};

/* Geometry comes from tokens; the shimmer/reduced-motion rules live in globals.css. */
const geometry: Record<SkeletonVariant, { height: string; radius: string }> = {
  line: { height: 'h-3', radius: 'var(--radius-field)' },
  tile: { height: 'h-16', radius: 'var(--radius-card)' },
  card: { height: 'h-20', radius: 'var(--radius-panel)' },
  row: { height: 'h-10', radius: 'var(--radius-field)' },
};

export default function Skeleton({
  variant = 'line',
  width,
  height,
  className = '',
  busy = false,
}: SkeletonProps) {
  const style: CSSProperties = { width, height, borderRadius: geometry[variant].radius };
  const a11y = busy
    ? { role: 'status' as const, 'aria-busy': true }
    : { 'aria-hidden': true as const };

  return (
    <div
      style={style}
      className={`skeleton w-full ${geometry[variant].height} ${className}`}
      {...a11y}
    />
  );
}
