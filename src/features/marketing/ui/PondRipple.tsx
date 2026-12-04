export interface PondRippleProps {
  size?: 'lg' | 'md'
}

/**
 * Pond ripple built entirely from CSS (no external image asset): two expanding
 * gradient rings plus three crisp rings, matching the reference motion.
 */
export function PondRipple({ size = 'lg' }: PondRippleProps) {
  const rippleClass = size === 'lg' ? 'h-[320px] w-[320px]' : 'h-[210px] w-[210px]'
  const ringClass = size === 'lg' ? 'h-[300px] w-[300px]' : 'h-[190px] w-[190px]'

  return (
    <>
      <span
        aria-hidden
        className={`pond-ripple ${rippleClass} rounded-full bg-[radial-gradient(circle,rgba(124,136,214,0.28)_0%,rgba(124,136,214,0)_60%)]`}
      />
      <span
        aria-hidden
        className={`pond-ripple ${rippleClass} rounded-full bg-[radial-gradient(circle,rgba(124,136,214,0.28)_0%,rgba(124,136,214,0)_60%)]`}
        style={{ animationDelay: '2.1s' }}
      />
      <span aria-hidden className={`pond-ring ${ringClass}`} />
      <span aria-hidden className={`pond-ring ${ringClass}`} style={{ animationDelay: '1.4s' }} />
      <span aria-hidden className={`pond-ring ${ringClass}`} style={{ animationDelay: '2.8s' }} />
    </>
  )
}