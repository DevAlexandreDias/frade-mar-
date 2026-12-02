import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { ChevronDown, Info } from 'lucide-react'
import { bmiLimitations, calcBmi } from '../lib/bmi'
import { goalLabels } from '../config/demo/modalities'
import { usePersistentState } from '../lib/storage'
import { number, cn } from '../lib/format'
import type { Goal } from '../types'
import { Field, Segmented, SelectField } from '../components/ui/primitives'
import { Button } from '../components/ui/Button'

const BANDS = [
  { from: 15, to: 18.5, label: 'Abaixo', color: '#9a9a9a' },
  { from: 18.5, to: 25, label: 'Referência', color: '#4ade80' },
  { from: 25, to: 30, label: 'Acima', color: '#fbbf24' },
  { from: 30, to: 40, label: 'Bem acima', color: '#ff591f' },
]

export function Calculator() {
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [goal, setGoal] = useState<Goal>('qualidade')
  const [freq, setFreq] = useState<'2' | '3' | '4' | '5'>('3')
  const [showLimits, setShowLimits] = useState(false)
  // Somente a meta de frequência fica salva no aparelho (nenhum dado corporal é armazenado)
  const [ticks, setTicks] = usePersistentState<Record<string, boolean>>('goal-ticks', {})

  const bmi = useMemo(() => calcBmi(Number(height.replace(',', '.')), Number(weight.replace(',', '.'))), [height, weight])
  const perWeek = Number(freq)
  const total = perWeek * 4
  const done = Object.entries(ticks).filter(([k, v]) => v && Number(k.split('-')[1]) < perWeek).length

  return (
    <section id="calculadora" aria-labelledby="calc-title" className="relative bg-ink py-24 md:py-36">
      <div className="container-x">
        <h2 id="calc-title" className="display text-[length:var(--text-mega)]">
          Seu ponto de partida
        </h2>
        <p className="mt-5 max-w-[52ch] text-lg text-bone/80">Calcule o IMC, entenda o que ele mostra (e o que não mostra) e defina uma meta de constância para as próximas quatro semanas.</p>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <div className="rounded-[6px] border border-line bg-graphite p-6 md:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Altura (cm)" inputMode="numeric" placeholder="Ex.: 172" value={height} onChange={(e) => setHeight(e.target.value.replace(/[^\d]/g, '').slice(0, 3))} />
              <Field label="Peso (kg)" inputMode="decimal" placeholder="Ex.: 74,5" value={weight} onChange={(e) => setWeight(e.target.value.replace(/[^\d,.]/g, '').slice(0, 5))} />
              <SelectField
                label="Objetivo"
                value={goal}
                onChange={(e) => setGoal(e.target.value as Goal)}
                options={(Object.keys(goalLabels) as Goal[]).map((g) => ({ value: g, label: goalLabels[g] }))}
                className="sm:col-span-2"
              />
              <div className="sm:col-span-2">
                <p className="mb-1.5 text-sm font-semibold">Frequência semanal pretendida</p>
                <Segmented label="Treinos por semana" value={freq} onChange={setFreq} options={['2', '3', '4', '5'].map((v) => ({ value: v as '2', label: `${v}x` }))} />
              </div>
            </div>

            <div className="mt-8 border-t border-line pt-7" aria-live="polite">
              {bmi ? (
                <>
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-sm text-metal">Seu IMC</p>
                      <p className="font-display text-6xl font-bold leading-none">{number(bmi.value, 1)}</p>
                    </div>
                    <p className="max-w-[16rem] text-right text-bone/85">{bmi.label}</p>
                  </div>
                  <div className="relative mt-6">
                    <div className="flex h-2.5 overflow-hidden rounded-full">
                      {BANDS.map((b) => (
                        <span key={b.label} style={{ flex: b.to - b.from, background: b.color, opacity: 0.85 }} />
                      ))}
                    </div>
                    <motion.span
                      className="absolute -top-1.5 h-5.5 w-1 -translate-x-1/2 rounded-full bg-bone shadow-[0_0_0_3px_#141414]"
                      animate={{ left: `${bmi.position * 100}%` }}
                      transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                      aria-hidden
                    />
                    <div className="mt-2 flex text-xs text-metal">
                      {BANDS.map((b) => (
                        <span key={b.label} style={{ flex: b.to - b.from }}>
                          {b.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-metal">Preencha altura e peso para ver o cálculo. Os dados não são enviados nem salvos.</p>
              )}
              <button type="button" aria-expanded={showLimits} onClick={() => setShowLimits((s) => !s)} className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-bone hover:text-flare">
                <Info size={16} aria-hidden /> Limitações do IMC
                <ChevronDown size={16} className={cn('transition-transform', showLimits && 'rotate-180')} aria-hidden />
              </button>
              {showLimits && (
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-metal">
                  {bmiLimitations.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex flex-col rounded-[6px] border border-line bg-graphite p-6 md:p-8">
            <div className="flex items-start justify-between gap-6">
              <div>
                <h3 className="font-display text-3xl font-bold uppercase">Meta de constância</h3>
                <p className="mt-1 text-bone/75">
                  {perWeek} treinos por semana para {goalLabels[goal].toLowerCase()}. Marque cada treino feito.
                </p>
              </div>
              <ProgressRing value={done / total} label={`${done} de ${total}`} />
            </div>
            <div className="mt-7 grid gap-3">
              {[0, 1, 2, 3].map((w) => (
                <div key={w} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-sm text-metal">Semana {w + 1}</span>
                  <div className="flex flex-wrap gap-2">
                    {Array.from({ length: perWeek }, (_, i) => {
                      const k = `${w}-${i}`
                      const on = !!ticks[k]
                      return (
                        <button
                          key={k}
                          type="button"
                          aria-pressed={on}
                          aria-label={`Semana ${w + 1}, treino ${i + 1}${on ? ' (feito)' : ''}`}
                          onClick={() => setTicks((t) => ({ ...t, [k]: !t[k] }))}
                          className={cn('grid size-11 place-items-center rounded-full border transition-[background-color,border-color,transform] active:scale-90', on ? 'border-flare bg-flare text-ink' : 'border-line hover:border-metal')}
                        >
                          {on ? '✓' : <span className="size-1.5 rounded-full bg-metal" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-metal">Constância saudável vale mais que intensidade. Ajuste a meta à sua rotina — sem culpa nos dias de descanso.</p>
            <div className="mt-auto flex flex-wrap gap-3 pt-7">
              <Button to="/" state={{ scrollTo: 'aula-experimental', modality: 'avaliacao-fisica' }}>
                Agendar avaliação física
              </Button>
              <Button variant="ghost" onClick={() => setTicks({})}>
                Zerar marcações
              </Button>
            </div>
          </div>
        </div>
        <p className="mt-6 max-w-[70ch] text-sm text-metal">
          Esta ferramenta não faz diagnóstico, não define peso ideal e não substitui orientação médica ou nutricional. Para um plano adequado ao seu corpo, faça uma avaliação com um profissional qualificado da academia.
        </p>
      </div>
    </section>
  )
}

export function ProgressRing({ value, label, size = 84 }: { value: number; label: string; size?: number }) {
  const r = size / 2 - 6
  const c = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#2b2b2b" strokeWidth="6" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ring-grad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          animate={{ strokeDashoffset: c * (1 - Math.min(1, value)) }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
        <defs>
          <linearGradient id="ring-grad">
            <stop offset="0" stopColor="#e52222" />
            <stop offset="1" stopColor="#ff591f" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute inset-0 grid place-items-center text-center text-xs font-semibold leading-tight">{label}</span>
    </div>
  )
}
