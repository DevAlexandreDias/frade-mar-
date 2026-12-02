import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, X } from 'lucide-react'
import { useModalities } from '../services/siteData'
import { goalLabels, intensityLabels, kindLabels, periodLabels } from '../config/demo/modalities'
import type { Goal, Intensity, Period } from '../types'
import { DemoTag } from '../components/ui/primitives'
import { IntensityMeter, ModalityIcon } from '../components/ui/ModalityIcon'
import { cn } from '../lib/format'
import { useFinePointer, usePrefersReducedMotion } from '../hooks'
import { media, photoUrl } from '../config/academy'

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'min-h-10 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors',
        active ? 'border-bone bg-bone text-ink' : 'border-line text-bone/75 hover:border-metal hover:text-bone',
      )}
    >
      {children}
    </button>
  )
}

export function Modalities() {
  const [list] = useModalities()
  const [params, setParams] = useSearchParams()
  const reduce = usePrefersReducedMotion()
  const fine = useFinePointer()
  const listRef = useRef<HTMLUListElement>(null)
  const [preview, setPreview] = useState<{ slug: string; x: number; y: number } | null>(null)
  const track = (slug: string) => (e: React.PointerEvent) => {
    if (!fine || reduce || !listRef.current) return
    const r = listRef.current.getBoundingClientRect()
    setPreview({ slug, x: e.clientX - r.left, y: e.clientY - r.top })
  }
  const goal = params.get('objetivo') as Goal | null
  const intensity = params.get('intensidade') as Intensity | null
  const period = params.get('periodo') as Period | null

  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params)
    if (!v || next.get(k) === v) next.delete(k)
    else next.set(k, v)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const filtered = useMemo(
    () =>
      list.filter(
        (m) =>
          m.active &&
          (!goal || (m.goals[goal] ?? 0) >= 2) &&
          (!intensity || m.intensity === intensity) &&
          (!period || m.periods.includes(period)),
      ),
    [list, goal, intensity, period],
  )
  const anyFilter = goal || intensity || period
  const allPending = list.every((m) => m.status === 'a-confirmar')

  return (
    <section id="modalidades" aria-labelledby="modalidades-title" className="relative bg-ink py-24 md:py-36">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="modalidades-title" className="display text-[length:var(--text-mega)]">
            Modalidades
          </h2>
          {allPending && (
            <p className="max-w-sm text-sm text-metal">
              <DemoTag className="mb-2">Lista em validação</DemoTag>
              <br />
              Modalidades sujeitas à confirmação da ProFire. Horários de turmas são demonstrativos.
            </p>
          )}
        </div>

        <div className="mt-10 space-y-4 border-y border-line py-5" role="group" aria-label="Filtros de modalidades">
          <FilterRow label="Objetivo">
            {(Object.keys(goalLabels) as Goal[]).map((g) => (
              <Chip key={g} active={goal === g} onClick={() => set('objetivo', g)}>
                {goalLabels[g]}
              </Chip>
            ))}
          </FilterRow>
          <div className="flex flex-col gap-4 md:flex-row md:gap-10">
            <FilterRow label="Intensidade">
              {(Object.keys(intensityLabels) as Intensity[]).map((i) => (
                <Chip key={i} active={intensity === i} onClick={() => set('intensidade', i)}>
                  {intensityLabels[i]}
                </Chip>
              ))}
            </FilterRow>
            <FilterRow label="Horário">
              {(Object.keys(periodLabels) as Period[]).map((p) => (
                <Chip key={p} active={period === p} onClick={() => set('periodo', p)}>
                  {periodLabels[p]}
                </Chip>
              ))}
            </FilterRow>
          </div>
          <div className="flex min-h-10 items-center justify-between gap-4 text-sm">
            <p className="text-metal" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'opção encontrada' : 'opções encontradas'}
            </p>
            {anyFilter && (
              <button type="button" onClick={() => setParams({}, { replace: true, preventScrollReset: true })} className="inline-flex min-h-10 items-center gap-1 font-semibold text-flare hover:text-bone">
                <X size={14} aria-hidden /> Limpar filtros
              </button>
            )}
          </div>
        </div>

        <ul ref={listRef} className="relative mt-2" onPointerLeave={() => setPreview(null)}>
          {/* prévia da foto seguindo o cursor (somente mouse) */}
          {fine && !reduce && (
            <li
              aria-hidden
              className="pointer-events-none absolute z-20 hidden aspect-[4/5] w-56 overflow-hidden rounded-[2px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] transition-[opacity,transform] duration-300 ease-out lg:block"
              style={{
                left: (preview?.x ?? 0) + 32,
                top: (preview?.y ?? 0) - 150,
                opacity: preview ? 1 : 0,
                transform: `rotate(-3deg) scale(${preview ? 1 : 0.9})`,
              }}
            >
              {list
                .filter((m) => media.modalities[m.slug]?.src)
                .map((m) => (
                  <img
                    key={m.slug}
                    src={photoUrl(media.modalities[m.slug].src!, 480)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                    className="absolute inset-0 size-full object-cover transition-opacity duration-300"
                    style={{ opacity: preview?.slug === m.slug ? 1 : 0 }}
                  />
                ))}
              <span className="absolute inset-0 bg-ember/25 mix-blend-color" />
            </li>
          )}
          <AnimatePresence initial={false} mode="popLayout">
            {filtered.map((m) => (
              <motion.li
                key={m.slug}
                layout={!reduce}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="border-b border-line"
                onPointerMove={track(m.slug)}
              >
                <Link
                  to={`/modalidades/${m.slug}`}
                  className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-3 overflow-hidden py-7 md:grid-cols-[4rem_minmax(0,1.4fr)_minmax(0,1fr)_auto] md:gap-x-8 md:py-9"
                  style={{ '--hue': m.hue } as React.CSSProperties}
                >
                  {/* luz da modalidade no hover */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -z-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                    style={{ background: `radial-gradient(60% 140% at 0% 50%, ${m.hue}2e, transparent 70%)` }}
                  />
                  <span className="relative grid size-12 place-items-center rounded-full border border-line transition-colors group-hover:border-[var(--hue)] md:size-16" style={{ color: m.hue }}>
                    <ModalityIcon icon={m.icon} size={22} />
                  </span>
                  <span className="relative">
                    <span className="display block text-[clamp(2.2rem,5vw,4.5rem)] text-bone transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2">
                      {m.name}
                    </span>
                    <span className="mt-1 block text-bone/65 md:hidden">{m.tagline}</span>
                  </span>
                  <span className="relative col-span-3 flex flex-wrap items-center gap-x-6 gap-y-2 md:col-span-1 md:flex-col md:items-start">
                    <span className="hidden text-bone/75 md:block">{m.tagline}</span>
                    <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
                      <IntensityMeter level={m.intensity} color={m.hue} />
                      <span className="text-sm text-metal">
                        {kindLabels[m.kind]} — {m.periods.map((p) => periodLabels[p]).join(', ')}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="relative col-start-3 row-start-1 text-metal transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-bone md:col-start-4"
                  />
                  <span className="sr-only">Ver detalhes de {m.name}</span>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {!filtered.length && (
          <div className="py-16 text-center">
            <p className="display text-4xl">Nenhuma modalidade com esses filtros</p>
            <p className="mt-3 text-metal">Tente outro horário ou objetivo — ou fale com a recepção, que pode indicar alternativas.</p>
            <button type="button" onClick={() => setParams({}, { replace: true, preventScrollReset: true })} className="mt-6 min-h-11 font-semibold text-flare underline-offset-4 hover:underline">
              Limpar filtros
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
      <span className="w-24 shrink-0 text-sm font-semibold text-metal">{label}</span>
      <div className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">{children}</div>
    </div>
  )
}
