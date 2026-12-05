interface SkeletonProps {
  width?: number | string
  height?: number | string
  className?: string
  rounded?: string
}

/** Minimal animated placeholder used while content loads. */
export default function Skeleton({
  width = '100%',
  height = '1rem',
  className = '',
  rounded = 'rounded-[var(--radius-input)]',
}: SkeletonProps = {}) {
  return <div aria-hidden="true" className={`skeleton-shimmer ${rounded} ${className}`} style={{ width, height }} />
}