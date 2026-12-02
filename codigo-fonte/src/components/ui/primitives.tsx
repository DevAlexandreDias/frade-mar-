import { useEffect, useId, useRef, useState, type ReactNode, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react'
import { Check as CheckIcon, ChevronDown, Info } from 'lucide-react'
import { cn } from '../../lib/format'
import { usePrefersReducedMotion, useInView } from '../../hooks'

/** Selo que identifica dados demonstrativos/fictícios. */
export function DemoTag({ children = 'Demonstrativo', title, className }: { children?: ReactNode; title?: string; className?: string }) {
  return (
    <span
      title={title ?? 'Informação demonstrativa — será substituída pelos dados oficiais da ProFire'}
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-warn/40 bg-warn/10 px-2 py-0.5 text-[0.72rem] font-semibold leading-5 text-warn',
        className,
      )}
    >
      <Info aria-hidden size={12} />
      {children}
    </span>
  )
}

export function StatusDot({ open, className }: { open: boolean; className?: string }) {
  return (
    <span className={cn('relative inline-flex size-2.5', className)} aria-hidden>
      {open && <span className="absolute inset-0 rounded-full bg-ok" style={{ animation: 'ember-pulse 2.2s ease-in-out infinite' }} />}
      <span className={cn('relative size-2.5 rounded-full', open ? 'bg-ok' : 'bg-metal')} />
    </span>
  )
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  error?: string
  optional?: boolean
}

export function Field({ label, hint, error, optional, className, id, ...rest }: FieldProps) {
  const auto = useId()
  const fid = id ?? auto
  const desc = `${fid}-desc`
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={fid} className="text-sm font-semibold text-bone">
        {label} {optional && <span className="font-normal text-metal">(opcional)</span>}
      </label>
      <input
        id={fid}
        aria-invalid={!!error || undefined}
        aria-describedby={hint || error ? desc : undefined}
        className={cn(
          'min-h-12 w-full rounded-[3px] border bg-ink/60 px-4 text-bone placeholder:text-metal/70 transition-colors',
          'focus:border-flare focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2',
          error ? 'border-flare' : 'border-line hover:border-metal/60',
        )}
        {...rest}
      />
      {(hint || error) && (
        <p id={desc} className={cn('text-sm', error ? 'text-flare' : 'text-metal')} role={error ? 'alert' : undefined}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  options: { value: string; label: string }[]
  error?: string
}

export function SelectField({ label, options, error, className, id, ...rest }: SelectProps) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={fid} className="text-sm font-semibold text-bone">
        {label}
      </label>
      <div className="relative">
        <select
          id={fid}
          aria-invalid={!!error || undefined}
          className={cn(
            'min-h-12 w-full appearance-none rounded-[3px] border bg-ink/60 px-4 pr-10 text-bone',
            error ? 'border-flare' : 'border-line hover:border-metal/60',
          )}
          {...rest}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} className="bg-graphite">
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-metal" />
      </div>
      {error && (
        <p className="text-sm text-flare" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function Check({ checked, onChange, children, id }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; id?: string }) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <label htmlFor={fid} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-bone/85">
      <span className="relative mt-0.5 inline-flex size-5 shrink-0">
        <input
          id={fid}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer size-5 cursor-pointer appearance-none rounded-[3px] border border-metal/70 bg-ink checked:border-flare checked:bg-flare"
        />
        <CheckIcon aria-hidden size={14} strokeWidth={3.5} className="pointer-events-none absolute left-[3px] top-[3px] text-ink opacity-0 peer-checked:opacity-100" />
      </span>
      <span>{children}</span>
    </label>
  )
}

/** Alternador segmentado acessível (radiogroup). */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
  fluid,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: ReactNode }[]
  label: string
  className?: string
  /** em telas pequenas ocupa a largura toda em grade 2×2 */
  fluid?: boolean
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('gap-1 rounded-[4px] border border-line bg-ink/70 p-1', fluid ? 'grid w-full grid-cols-2 sm:inline-flex sm:w-auto' : 'inline-flex flex-wrap', className)}
    >
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'min-h-10 rounded-[3px] px-3 text-sm font-semibold transition-colors sm:px-4',
              active ? 'bg-bone text-ink' : 'text-bone/70 hover:bg-bone/5 hover:text-bone',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Número animado ao entrar na tela. */
export function CountUp({ to, decimals = 0, prefix = '', suffix = '', duration = 1400 }: { to: number; decimals?: number; prefix?: string; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, '0px', true)
  const reduce = usePrefersReducedMotion()
  const [val, setVal] = useState(reduce ? to : 0)
  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setVal(to)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 4)
      setVal(to * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, to, duration, reduce])
  const text = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(val)
  return (
    <span ref={ref} aria-label={`${prefix}${new Intl.NumberFormat('pt-BR', { minimumFractionDigits: decimals }).format(to)}${suffix}`}>
      <span aria-hidden>
        {prefix}
        {text}
        {suffix}
      </span>
    </span>
  )
}

export function SectionTitle({ children, id, className, as: As = 'h2' }: { children: ReactNode; id?: string; className?: string; as?: 'h1' | 'h2' }) {
  return (
    <As id={id} className={cn('display text-[length:var(--text-title)]', className)}>
      {children}
    </As>
  )
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('min-w-0 rounded-[6px] border border-line bg-carbon/70', className)}>{children}</div>
}

/** Interruptor acessível (role="switch"). */
export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <p id={`${id}-l`} className="font-semibold text-bone">
          {label}
        </p>
        {description && <p className="text-sm text-metal">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        onClick={() => onChange(!checked)}
        className={cn('relative h-7 w-12 shrink-0 rounded-full border transition-colors', checked ? 'border-flare bg-flare' : 'border-line bg-ink')}
      >
        <span className={cn('absolute left-[2px] top-[2px] size-[22px] rounded-full bg-bone shadow transition-transform duration-200', checked ? 'translate-x-[20px]' : 'translate-x-0')} />
      </button>
    </div>
  )
}

/** Barra de progresso com rótulo textual. */
export function ProgressBar({ value, label, className }: { value: number; label?: string; className?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div className={className}>
      <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full bg-gradient-to-r from-ember to-flare transition-[width] duration-700 ease-out" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
