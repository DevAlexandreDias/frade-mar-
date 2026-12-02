import { useId } from 'react'
import { media } from '../../config/academy'
import { cn } from '../../lib/format'

/**
 * Marca provisória da demonstração (chama angular + "PROFIRE").
 * Quando `media.logo` for definido em config/academy.ts, o logotipo oficial é usado no lugar.
 */
export function FlameMark({ className, idPrefix }: { className?: string; idPrefix?: string }) {
  const auto = useId().replace(/:/g, '')
  const id = idPrefix ?? auto
  return (
    <svg viewBox="0 0 40 48" className={className} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}-outer`} x1="0" y1="1" x2="0.3" y2="0">
          <stop offset="0" stopColor="#c41c1c" />
          <stop offset="0.55" stopColor="#e52222" />
          <stop offset="1" stopColor="#ff591f" />
        </linearGradient>
        <linearGradient id={`${id}-core`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff591f" />
          <stop offset="1" stopColor="#ffc08a" />
        </linearGradient>
      </defs>
      <path d="M20 1 30 17 34 12 39 30 32.5 47H7.5L1 30 7.5 19.5 12 26 14.5 11Z" fill={`url(#${id}-outer)`} />
      <path d="M20.5 21 27.5 33.5 24.5 47h-9L12.5 33.5Z" fill={`url(#${id}-core)`} />
    </svg>
  )
}

export function Logo({ className, mark = true, label = true }: { className?: string; mark?: boolean; label?: boolean }) {
  if (media.logo) {
    return <img src={media.logo} alt="ProFire" className={cn('h-9 w-auto', className)} />
  }
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      {mark && <FlameMark className="h-[1.6em] w-auto -translate-y-[0.06em]" />}
      {label && (
        <span className="display-italic text-[1.55em] leading-none tracking-[-0.01em] text-bone">
          Pro<span className="tracking-[0.02em]">fire</span>
        </span>
      )}
      <span className="sr-only">ProFire Academia</span>
    </span>
  )
}
