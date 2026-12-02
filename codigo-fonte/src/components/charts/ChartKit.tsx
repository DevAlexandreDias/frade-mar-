import type { ReactNode } from 'react'

/** Tokens de gráfico (tema escuro): grade e eixos recessivos, texto sempre nas cores de texto. */
export const chart = {
  grid: '#232323',
  axis: '#9a9a9a',
  series: '#ff591f',
  seriesAlt: '#e52222',
  surface: '#141414',
  font: 12,
}

export const axisProps = {
  stroke: chart.grid,
  tick: { fill: chart.axis, fontSize: chart.font },
  tickLine: false,
  axisLine: false,
} as const

interface TooltipPayload {
  value?: number | string
  name?: string
  payload?: Record<string, unknown>
}

/** Tooltip escuro padrão para Recharts. */
export function ChartTooltip({
  active,
  payload,
  label,
  format,
  unit,
}: {
  active?: boolean
  payload?: TooltipPayload[]
  label?: string | number
  format?: (v: number) => string
  unit?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-[6px] border border-line bg-ink/95 px-3 py-2 text-sm shadow-xl">
      <p className="text-metal">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-semibold text-bone">
          {p.name && payload.length > 1 ? `${p.name}: ` : ''}
          {typeof p.value === 'number' && format ? format(p.value) : p.value}
          {unit ? ` ${unit}` : ''}
        </p>
      ))}
    </div>
  )
}

export function ChartCard({ title, subtitle, children, action, className = '' }: { title: string; subtitle?: string; children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-[8px] border border-line bg-graphite p-5 md:p-6 ${className}`}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold uppercase tracking-wide">{title}</h2>
          {subtitle && <p className="text-sm text-metal">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
