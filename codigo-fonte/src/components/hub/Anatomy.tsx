import type { ReactNode } from 'react'
import type { MuscleGroup } from '../../types'
import { cn } from '../../lib/format'

export const muscleLabels: Record<MuscleGroup, string> = {
  peito: 'Peito',
  ombros: 'Ombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  antebraco: 'Antebraço',
  abdomen: 'Abdômen',
  obliquos: 'Oblíquos',
  costas: 'Costas',
  trapezio: 'Trapézio',
  lombar: 'Lombar',
  gluteos: 'Glúteos',
  quadriceps: 'Quadríceps',
  posteriores: 'Posteriores de coxa',
  panturrilhas: 'Panturrilhas',
}

type Shape = ReactNode
/** Formas do lado esquerdo da figura; o lado direito é espelhado. */
const FRONT: Partial<Record<MuscleGroup, Shape>> = {
  trapezio: <path d="M100 62 L88 64 Q80 72 72 78 L92 80 L100 74 Z" />,
  ombros: <ellipse cx="64" cy="92" rx="13" ry="16" transform="rotate(-14 64 92)" />,
  peito: <path d="M99 80 L78 82 Q68 92 70 108 Q74 120 90 120 Q98 118 99 112 Z" />,
  biceps: <ellipse cx="57" cy="128" rx="8.5" ry="19" transform="rotate(8 57 128)" />,
  antebraco: <ellipse cx="50" cy="174" rx="7.5" ry="24" transform="rotate(10 50 174)" />,
  abdomen: (
    <>
      <rect x="88" y="124" width="10.5" height="13" rx="3" />
      <rect x="88" y="139.5" width="10.5" height="13" rx="3" />
      <rect x="88" y="155" width="10.5" height="17" rx="3" />
    </>
  ),
  obliquos: <path d="M86 122 L76 120 Q72 146 78 176 L86 178 Z" />,
  quadriceps: <path d="M79 198 Q70 240 75 288 L95 290 Q100 246 99 204 Q90 204 79 198 Z" />,
  panturrilhas: <path d="M77 312 Q72 340 78 372 L90 374 Q95 340 93 312 Z" />,
}
const BACK: Partial<Record<MuscleGroup, Shape>> = {
  costas: <path d="M99 100 L76 92 Q66 118 76 148 Q86 162 99 164 Z" />,
  trapezio: <path d="M100 58 L86 68 L70 80 L100 126 Z" />,
  ombros: <ellipse cx="64" cy="92" rx="13" ry="16" transform="rotate(-14 64 92)" />,
  triceps: <ellipse cx="57" cy="128" rx="9" ry="19" transform="rotate(8 57 128)" />,
  antebraco: <ellipse cx="50" cy="174" rx="7.5" ry="24" transform="rotate(10 50 174)" />,
  lombar: <path d="M88 164 L100 166 L100 190 L86 188 Q84 176 88 164 Z" />,
  gluteos: <ellipse cx="88" cy="208" rx="13" ry="15" />,
  posteriores: <path d="M78 224 Q71 256 76 290 L95 290 Q99 256 98 226 Q88 230 78 224 Z" />,
  panturrilhas: <path d="M76 308 Q69 334 78 366 L91 368 Q97 336 94 308 Z" />,
}

function Neutral({ back }: { back?: boolean }) {
  const side = (
    <>
      <ellipse cx="45" cy="208" rx="6" ry="9" />
      <ellipse cx="85" cy="300" rx="9" ry="8" />
      <ellipse cx="85" cy="388" rx="9" ry="6" />
      {!back && <path d="M78 178 L100 182 L100 200 Q90 200 80 196 Z" />}
    </>
  )
  return (
    <g fill="#161616" stroke="#2a2a2a" strokeWidth="1">
      <ellipse cx="100" cy="34" rx="18" ry="22" />
      <rect x="93" y="52" width="14" height="14" rx="4" />
      {side}
      <g transform="translate(200 0) scale(-1 1)">{side}</g>
    </g>
  )
}

function Figure({
  shapes,
  active,
  focus,
  onSelect,
  label,
  back,
}: {
  shapes: Partial<Record<MuscleGroup, Shape>>
  active: Set<MuscleGroup>
  focus?: MuscleGroup | null
  onSelect?: (m: MuscleGroup) => void
  label: string
  back?: boolean
}) {
  return (
    <figure className="flex flex-col items-center">
      <svg viewBox="30 4 140 400" className="h-auto w-full max-w-[180px]" aria-hidden>
        <defs>
          <linearGradient id={`hot-${label}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff591f" />
            <stop offset="1" stopColor="#c41c1c" />
          </linearGradient>
          <filter id={`glow-${label}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <Neutral back={back} />
        {(Object.entries(shapes) as [MuscleGroup, Shape][]).map(([m, shape]) => {
          const on = active.has(m)
          const isFocus = focus === m
          const props = {
            fill: on ? `url(#hot-${label})` : '#1f1f1f',
            stroke: isFocus ? '#f5f5f5' : on ? '#ff8a5c' : '#303030',
            strokeWidth: isFocus ? 2 : 1,
            opacity: focus && !isFocus && on ? 0.55 : 1,
            filter: on ? `url(#glow-${label})` : undefined,
          }
          return (
            <g key={m} {...props} onClick={() => onSelect?.(m)} className={cn(onSelect && 'cursor-pointer', 'transition-[opacity] duration-300')}>
              <title>{muscleLabels[m]}</title>
              {shape}
              <g transform="translate(200 0) scale(-1 1)">{shape}</g>
            </g>
          )
        })}
      </svg>
      <figcaption className="mt-2 text-xs text-metal">{label}</figcaption>
    </figure>
  )
}

/**
 * Mapa anatômico interativo: destaca os grupos musculares associados aos exercícios cadastrados.
 * O SVG é visual; a lista de grupos ao lado é o controle acessível (teclado e leitor de tela).
 */
export function Anatomy({
  active,
  focus,
  onSelect,
  compact,
}: {
  active: MuscleGroup[]
  focus?: MuscleGroup | null
  onSelect?: (m: MuscleGroup | null) => void
  compact?: boolean
}) {
  const set = new Set(active)
  const groups = (Object.keys(muscleLabels) as MuscleGroup[]).filter((m) => set.has(m))
  return (
    <div className={cn('grid gap-6', !compact && 'md:grid-cols-[1fr_auto]')}>
      <div className="grid grid-cols-2 gap-2">
        <Figure shapes={FRONT} active={set} focus={focus} onSelect={onSelect} label="Frente" />
        <Figure shapes={BACK} active={set} focus={focus} onSelect={onSelect} label="Costas" back />
      </div>
      {!compact && (
        <div className="md:w-48">
          <p className="text-sm font-semibold text-bone">Grupos trabalhados</p>
          <ul className="mt-3 flex flex-wrap gap-2 md:flex-col">
            {groups.map((m) => (
              <li key={m}>
                <button
                  type="button"
                  aria-pressed={focus === m}
                  onClick={() => onSelect?.(focus === m ? null : m)}
                  className={cn('flex min-h-10 items-center gap-2 rounded-full border px-3 text-sm transition-colors', focus === m ? 'border-bone bg-bone text-ink' : 'border-line text-bone/85 hover:border-metal')}
                >
                  <span className="size-2 rounded-full bg-flare" aria-hidden /> {muscleLabels[m]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
