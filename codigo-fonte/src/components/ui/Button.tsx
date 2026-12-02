import { forwardRef, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '../../lib/format'
import { useFinePointer, usePrefersReducedMotion } from '../../hooks'

type Variant = 'primary' | 'outline' | 'ghost' | 'light'
type Size = 'sm' | 'md' | 'lg'

const base =
  'group relative inline-flex select-none items-center justify-center gap-2 font-display font-bold uppercase tracking-[0.06em] transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-out disabled:opacity-45 disabled:pointer-events-none'

const variants: Record<Variant, string> = {
  primary:
    'bg-ember-deep text-bone shadow-[0_0_0_1px_rgba(255,89,31,0.15),0_10px_40px_-12px_rgba(229,34,34,0.7)] hover:shadow-[0_0_0_1px_rgba(255,89,31,0.5),0_14px_50px_-10px_rgba(255,89,31,0.75)] active:translate-y-px',
  outline: 'border border-bone/35 text-bone hover:border-bone hover:bg-bone/5 active:translate-y-px',
  ghost: 'text-bone/80 hover:text-bone hover:bg-bone/5',
  light: 'bg-bone text-ink hover:bg-white active:translate-y-px',
}

const sizes: Record<Size, string> = {
  sm: 'min-h-10 px-4 text-[0.95rem] rounded-[3px]',
  md: 'min-h-12 px-6 text-[1.05rem] rounded-[3px]',
  lg: 'min-h-14 px-8 text-[1.2rem] rounded-[3px]',
}

interface Common {
  variant?: Variant
  size?: Size
  magnetic?: boolean
  children: ReactNode
  className?: string
}

type AsButton = Common & ComponentPropsWithoutRef<'button'> & { to?: undefined; href?: undefined }
type AsLink = Common & { to: string; href?: undefined; onClick?: () => void; 'aria-label'?: string; state?: unknown }
type AsAnchor = Common & { href: string; to?: undefined; target?: string; rel?: string; onClick?: () => void; 'aria-label'?: string }

export type ButtonProps = AsButton | AsLink | AsAnchor

/** Botão com efeito magnético discreto (apenas mouse e sem redução de movimento). */
export const Button = forwardRef<HTMLElement, ButtonProps>(function Button(props, _ref) {
  const { variant = 'primary', size = 'md', magnetic = false, className, children } = props
  const wrap = useRef<HTMLSpanElement>(null)
  const fine = useFinePointer()
  const reduce = usePrefersReducedMotion()
  const enabled = magnetic && fine && !reduce

  const onMove = (e: React.PointerEvent) => {
    if (!enabled || !wrap.current) return
    const r = wrap.current.getBoundingClientRect()
    const x = (e.clientX - r.left - r.width / 2) * 0.18
    const y = (e.clientY - r.top - r.height / 2) * 0.28
    wrap.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
  }
  const onLeave = () => {
    if (wrap.current) wrap.current.style.transform = ''
  }

  const cls = cn(base, variants[variant], sizes[size], className)
  let el: ReactNode
  if ('to' in props && props.to) {
    el = (
      <Link to={props.to} state={props.state} className={cls} onClick={props.onClick} aria-label={props['aria-label']}>
        {children}
      </Link>
    )
  } else if ('href' in props && props.href) {
    el = (
      <a href={props.href} target={props.target} rel={props.rel} className={cls} onClick={props.onClick} aria-label={props['aria-label']}>
        {children}
      </a>
    )
  } else {
    const { variant: _v, size: _s, magnetic: _m, className: _c, children: _ch, ...rest } = props as AsButton
    el = (
      <button type="button" {...rest} className={cls}>
        {children}
      </button>
    )
  }

  if (!magnetic) return <>{el}</>
  return (
    <span
      ref={wrap}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="inline-flex transition-transform duration-300 ease-[var(--ease-out-expo)]"
    >
      {el}
    </span>
  )
})
