import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Award, CalendarCheck, CheckCircle2, ChevronLeft, ChevronRight, Clock, Flame, Lock, Medal, Plus, Send, Trophy } from 'lucide-react'
import { useHub } from './HubApp'
import { Anatomy, muscleLabels } from '../../components/hub/Anatomy'
import { ChartCard, ChartTooltip, axisProps, chart } from '../../components/charts/ChartKit'
import { CountUp, DemoTag, Panel, ProgressBar, Segmented, Switch } from '../../components/ui/primitives'
import { Button } from '../../components/ui/Button'
import { ProgressRing } from '../../sections/Calculator'
import { weeklyCounts, LEVELS } from '../../lib/challenge'
import { addDays, fmtDate, parseISODate, startOfWeek, toISODate } from '../../lib/dates'
import { cn, money, number } from '../../lib/format'
import { zonedParts } from '../../lib/hours'
import { academy, whatsappLink } from '../../config/academy'
import { plans } from '../../config/demo/plans'
import { demoMessages } from '../../config/demo/student'
import { usePersistentState, clearDemoData } from '../../lib/storage'
import type { MuscleGroup } from '../../types'

function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <h1 className="display text-[clamp(2.2rem,5vw,3.6rem)]">{title}</h1>
      {children}
    </div>
  )
}

function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-[8px] border border-line bg-graphite p-4 md:p-5">
      <p className="text-sm text-metal">{label}</p>
      <p className="mt-1 font-display text-[2.2rem] font-bold leading-none">{value}</p>
      {hint && <p className="mt-1.5 text-xs text-metal">{hint}</p>}
    </div>
  )
}

/* ============================ INÍCIO ============================ */
export function HubDashboard() {
  const h = useHub()
  const hour = Math.floor(zonedParts(new Date(), academy.timezone).minutes / 60)
  const greet = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'
  const weeks = useMemo(() => weeklyCounts(h.attendance, h.today, 10), [h.attendance, h.today])
  const thisWeek = weeks[weeks.length - 1].count
  const avgWeek = weeks.slice(-9, -1).reduce((a, w) => a + w.count, 0) / 8
  const plan = plans.find((p) => p.id === h.student.planId)!
  const openPay = h.payments.find((p) => p.status === 'aberto')
  const [lift, setLift] = useState<'supino' | 'agachamento' | 'puxada' | 'remada'>('supino')
  const liftNames = { supino: 'Supino', agachamento: 'Agachamento', puxada: 'Puxada', remada: 'Remada' }
  const liftData = h.logs.filter((l) => l.exerciseId === lift).map((l) => ({ date: fmtDate(l.date, { day: '2-digit', month: '2-digit' }), carga: l.load }))

  // músculos da semana: cada dia treinado segue o rodízio A/B/C
  const weekStartIso = toISODate(startOfWeek(h.today))
  const weekMuscles = new Set<MuscleGroup>()
  h.attendance.forEach((d, i) => {
    if (d >= weekStartIso) h.plan[i % h.plan.length].exercises.forEach((e) => e.muscles.forEach((m) => weekMuscles.add(m)))
  })

  return (
    <div>
      <div className="mb-8">
        <p className="text-metal">
          Plano {plan.name} — aluno desde {fmtDate(h.student.memberSince, { month: 'long', year: 'numeric' })}
        </p>
        <h1 className="display mt-1 text-[clamp(2.4rem,6vw,4rem)]">
          {greet}, {h.student.firstName}
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr_1fr]">
        <div className="relative overflow-hidden rounded-[10px] border border-ember/40 bg-carbon p-6">
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full" style={{ background: 'radial-gradient(closest-side, rgba(229,34,34,0.35), transparent 65%)' }} />
          <p className="relative text-sm text-metal">Próximo treino</p>
          <p className="display-italic relative mt-1 text-5xl">{h.nextWorkout.label}</p>
          <p className="relative text-bone/80">
            {h.nextWorkout.focus} — {h.nextWorkout.exercises.length} exercícios
          </p>
          <div className="relative mt-6 flex flex-wrap gap-2">
            <Button to={`/hub/treino?dia=${h.nextWorkout.id}`} size="sm">
              Abrir ficha
            </Button>
            <Button href={whatsappLink('Olá! Sou aluno e queria tirar uma dúvida sobre minha ficha.')} target="_blank" rel="noopener noreferrer" size="sm" variant="ghost">
              Dúvida na ficha
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-5 rounded-[10px] border border-line bg-graphite p-6">
          <ProgressRing value={thisWeek / h.student.weeklyTarget} label={`${thisWeek} de ${h.student.weeklyTarget}`} size={96} />
          <div>
            <p className="font-display text-2xl font-bold uppercase">Esta semana</p>
            <p className="text-sm text-bone/75">Meta de {h.student.weeklyTarget} treinos</p>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-flare">
              <Flame size={15} aria-hidden /> {h.challenge.streak} {h.challenge.streak === 1 ? 'semana seguida' : 'semanas seguidas'}
            </p>
          </div>
        </div>
        <Link to="/hub/conquistas" className="group rounded-[10px] border border-line bg-graphite p-6 transition-colors hover:border-metal">
          <p className="text-sm text-metal">FIRE CHALLENGE</p>
          <p className="mt-1 font-display text-3xl font-bold uppercase">Nível {h.challenge.level.name}</p>
          <ProgressBar className="mt-4" value={h.challenge.levelProgress} label="Progresso para o próximo nível" />
          <p className="mt-2 text-sm text-metal">
            {h.challenge.xp} XP{h.challenge.next ? ` — faltam ${h.challenge.next.min - h.challenge.xp} para ${h.challenge.next.name}` : ''}
          </p>
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Média semanal" value={<CountUp to={avgWeek} decimals={1} />} hint="treinos nas últimas 8 semanas" />
        <Stat label="Últimos 30 dias" value={<CountUp to={h.challenge.last30} />} hint="treinos registrados" />
        <Stat label="Total na ProFire" value={<CountUp to={h.attendance.length} />} hint="treinos desde a matrícula" />
        <Stat
          label="Mensalidade"
          value={<span className="flex items-center gap-2 text-ok"><CheckCircle2 size={26} aria-hidden /> Em dia</span>}
          hint={openPay ? `Próximo vencimento ${fmtDate(openPay.due, { day: '2-digit', month: '2-digit' })}` : undefined}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <ChartCard title="Frequência semanal" subtitle="Treinos por semana nas últimas 10 semanas; linha tracejada = meta">
          <div className="h-60">
            <ResponsiveContainer>
              <BarChart data={weeks} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={chart.grid} />
                <XAxis dataKey="label" {...axisProps} />
                <YAxis allowDecimals={false} {...axisProps} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} content={<ChartTooltip unit="treinos" />} />
                <ReferenceLine y={h.student.weeklyTarget} stroke="#9a9a9a" strokeDasharray="4 4" />
                <Bar dataKey="count" name="Treinos" fill={chart.series} radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
        <ChartCard
          title="Evolução de carga"
          subtitle={`${liftNames[lift]} — carga em kg nas séries de 8+ repetições`}
          action={<Segmented label="Exercício" value={lift} onChange={setLift} options={(Object.keys(liftNames) as (keyof typeof liftNames)[]).map((k) => ({ value: k, label: liftNames[k] }))} />}
        >
          <div className="h-60">
            <ResponsiveContainer>
              <LineChart data={liftData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={chart.grid} />
                <XAxis dataKey="date" {...axisProps} minTickGap={16} />
                <YAxis domain={['dataMin - 5', 'dataMax + 5']} {...axisProps} />
                <Tooltip content={<ChartTooltip unit="kg" format={(v) => number(v, 1)} />} cursor={{ stroke: '#3a3a3a' }} />
                <Line type="monotone" dataKey="carga" name="Carga" stroke={chart.series} strokeWidth={2} dot={{ r: 3, fill: chart.series, strokeWidth: 0 }} activeDot={{ r: 6, stroke: chart.surface, strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <ChartCard title="Músculos da semana" subtitle="Grupos trabalhados nos treinos desta semana">
          {weekMuscles.size ? <Anatomy active={[...weekMuscles]} compact /> : <p className="text-metal">Nenhum treino registrado nesta semana ainda.</p>}
        </ChartCard>
        <ChartCard title="Metas" subtitle="Definidas com o professor">
          <Goals />
        </ChartCard>
      </div>
    </div>
  )
}

function Goals() {
  const h = useHub()
  return (
    <ul className="space-y-5">
      {h.goals.map((g) => {
        const done = g.current >= g.target
        return (
          <li key={g.id}>
            <div className="flex items-baseline justify-between gap-4">
              <p className="font-semibold">{g.label}</p>
              <p className={cn('shrink-0 text-sm', done ? 'text-ok' : 'text-metal')}>
                {done && <CheckCircle2 size={14} className="mr-1 inline" aria-hidden />}
                {number(g.current, g.unit === 'kg' && g.current % 1 ? 1 : 0)} / {g.target} {g.unit}
              </p>
            </div>
            <ProgressBar className="mt-2" value={g.current / g.target} label={g.label} />
          </li>
        )
      })}
    </ul>
  )
}

/* ============================ TREINO ============================ */
export function HubWorkout() {
  const h = useHub()
  const [params] = useSearchParams()
  const initial = params.get('dia') ?? 'A'
  const [day, setDay] = useState(initial)
  const [focus, setFocus] = useState<MuscleGroup | null>(null)
  const [hover, setHover] = useState<MuscleGroup[] | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const workout = h.plan.find((w) => w.id === day) ?? h.plan[0]
  const muscles = [...new Set(workout.exercises.flatMap((e) => e.muscles))]
  const list = focus ? workout.exercises.filter((e) => e.muscles.includes(focus)) : workout.exercises
  const recent = [...h.logs].reverse().slice(0, 12)
  const allExercises = h.plan.flatMap((w) => w.exercises)

  return (
    <div>
      <PageTitle title="Ficha de treino">
        <p className="text-sm text-metal">
          Cadastrada por {h.student.coach} (professora fictícia) — atualizada esta semana
        </p>
      </PageTitle>

      <div role="tablist" aria-label="Dias de treino" className="mb-6 flex gap-2 overflow-x-auto">
        {h.plan.map((w) => (
          <button
            key={w.id}
            role="tab"
            aria-selected={w.id === day}
            onClick={() => {
              setDay(w.id)
              setFocus(null)
              setOpen(null)
            }}
            className={cn('min-h-14 shrink-0 rounded-[6px] border px-5 text-left transition-colors', w.id === day ? 'border-flare bg-flare/10' : 'border-line hover:border-metal')}
          >
            <span className="block font-display text-xl font-bold uppercase">{w.label}</span>
            <span className="block text-xs text-metal">{w.focus}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div role="tabpanel" aria-label={workout.label} className="min-w-0">
          {focus && (
            <p className="mb-3 flex items-center gap-2 text-sm text-metal">
              Filtrando por {muscleLabels[focus]}.
              <button type="button" className="min-h-9 font-semibold text-flare" onClick={() => setFocus(null)}>
                Mostrar todos
              </button>
            </p>
          )}
          <ol className="space-y-3">
            {list.map((e, i) => {
              const last = h.logs.filter((l) => l.exerciseId === e.id).slice(-3)
              const isOpen = open === e.id
              return (
                <li key={e.id} onMouseEnter={() => setHover(e.muscles)} onMouseLeave={() => setHover(null)} className="rounded-[8px] border border-line bg-graphite">
                  <div className="flex items-start gap-4 p-4 md:p-5">
                    <span className="font-display text-2xl font-bold text-metal">{String(i + 1).padStart(2, '0')}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-semibold">{e.name}</p>
                      <p className="mt-0.5 text-sm text-bone/75">
                        {e.sets} × {e.reps}
                        {e.load ? ` — ${e.load} kg` : ''}
                        {e.rest ? ` — descanso ${e.rest}` : ''}
                      </p>
                      {e.notes && <p className="text-xs text-metal">{e.notes}</p>}
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {e.muscles.map((m) => (
                          <li key={m} className="rounded-full bg-carbon px-2.5 py-0.5 text-xs text-bone/80">
                            {muscleLabels[m]}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button type="button" onClick={() => setOpen(isOpen ? null : e.id)} aria-expanded={isOpen} aria-label={`Registrar série de ${e.name}`} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-[4px] border border-line px-3 text-sm font-semibold hover:border-flare">
                      <Plus size={16} aria-hidden /> Registrar
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                        <LogForm exerciseId={e.id} defaultLoad={e.load ?? 0} onDone={() => setOpen(null)} />
                        {last.length > 0 && (
                          <p className="px-5 pb-4 text-xs text-metal">
                            Últimos registros: {last.map((l) => `${number(l.load, l.load % 1 ? 1 : 0)} kg × ${l.reps} (${fmtDate(l.date, { day: '2-digit', month: '2-digit' })})`).join('; ')}
                          </p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              )
            })}
          </ol>
        </div>
        <div className="xl:sticky xl:top-24 xl:self-start">
          <ChartCard title="Mapa muscular" subtitle="Toque em um grupo para filtrar os exercícios">
            <Anatomy active={hover ?? muscles} focus={focus} onSelect={setFocus} />
          </ChartCard>
        </div>
      </div>

      <section className="mt-10" aria-labelledby="historico">
        <h2 id="historico" className="font-display text-2xl font-bold uppercase">
          Histórico de exercícios
        </h2>
        <div className="mt-4 overflow-x-auto rounded-[8px] border border-line">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="bg-carbon text-metal">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Data</th>
                <th scope="col" className="px-4 py-3 font-semibold">Exercício</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Carga</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Repetições</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((l) => (
                <tr key={l.id} className="border-t border-line">
                  <td className="px-4 py-3 tabular-nums">{fmtDate(l.date)}</td>
                  <td className="px-4 py-3">
                    {allExercises.find((x) => x.id === l.exerciseId)?.name ?? l.exerciseId}
                    {l.id.startsWith('u') && <span className="ml-2 rounded-full bg-flare/15 px-2 py-0.5 text-xs text-flare">seu registro</span>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{number(l.load, l.load % 1 ? 1 : 0)} kg</td>
                  <td className="px-4 py-3 text-right tabular-nums">{l.reps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function LogForm({ exerciseId, defaultLoad, onDone }: { exerciseId: string; defaultLoad: number; onDone: () => void }) {
  const h = useHub()
  const [load, setLoad] = useState(String(defaultLoad || ''))
  const [reps, setReps] = useState('10')
  const [saved, setSaved] = useState(false)
  const valid = Number(load.replace(',', '.')) >= 0 && Number(reps) > 0 && Number(reps) <= 100
  return (
    <form
      className="flex flex-wrap items-end gap-3 border-t border-line px-5 py-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!valid) return
        h.addLog(exerciseId, Number(load.replace(',', '.')), Number(reps))
        setSaved(true)
        setTimeout(onDone, 900)
      }}
    >
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Carga (kg)
        <input inputMode="decimal" value={load} onChange={(e) => setLoad(e.target.value.replace(/[^\d,.]/g, '').slice(0, 6))} className="min-h-11 w-28 rounded-[3px] border border-line bg-ink px-3 font-normal focus:border-flare focus:outline-none" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Repetições
        <input inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value.replace(/\D/g, '').slice(0, 3))} className="min-h-11 w-24 rounded-[3px] border border-line bg-ink px-3 font-normal focus:border-flare focus:outline-none" />
      </label>
      <Button type="submit" size="sm" disabled={!valid || saved}>
        {saved ? 'Registrado' : 'Salvar série'}
      </Button>
      <span className="sr-only" aria-live="polite">
        {saved ? 'Série registrada' : ''}
      </span>
    </form>
  )
}

/* ============================ EVOLUÇÃO ============================ */
export function HubProgress() {
  const h = useHub()
  const metrics = { weight: { label: 'Peso', unit: 'kg' }, waist: { label: 'Cintura', unit: 'cm' }, chest: { label: 'Peito', unit: 'cm' }, arm: { label: 'Braço', unit: 'cm' }, thigh: { label: 'Coxa', unit: 'cm' } }
  const [metric, setMetric] = useState<keyof typeof metrics>('weight')
  const data = h.measurements.map((m) => ({ date: fmtDate(m.date, { month: 'short' }).replace('.', ''), value: m[metric] }))
  const first = h.measurements[0][metric]
  const last = h.measurements.at(-1)![metric]
  const diff = last - first
  return (
    <div>
      <PageTitle title="Evolução">
        <DemoTag>Medidas fictícias</DemoTag>
      </PageTitle>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <ChartCard
          title="Histórico de medidas"
          subtitle={`${metrics[metric].label}: ${diff >= 0 ? '+' : ''}${number(diff, 1)} ${metrics[metric].unit} em ${h.measurements.length} avaliações`}
          action={<Segmented label="Medida" value={metric} onChange={setMetric} options={(Object.keys(metrics) as (keyof typeof metrics)[]).map((k) => ({ value: k, label: metrics[k].label }))} />}
        >
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={chart.grid} />
                <XAxis dataKey="date" {...axisProps} />
                <YAxis domain={['dataMin - 2', 'dataMax + 2']} {...axisProps} />
                <Tooltip content={<ChartTooltip unit={metrics[metric].unit} format={(v) => number(v, 1)} />} cursor={{ stroke: '#3a3a3a' }} />
                <Line type="monotone" dataKey="value" name={metrics[metric].label} stroke={chart.series} strokeWidth={2} dot={{ r: 4, fill: chart.series, strokeWidth: 0 }} activeDot={{ r: 6, stroke: chart.surface, strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <caption className="sr-only">Tabela de medidas</caption>
              <thead className="text-metal">
                <tr>
                  <th scope="col" className="py-2 font-semibold">Data</th>
                  {Object.values(metrics).map((m) => (
                    <th key={m.label} scope="col" className="py-2 text-right font-semibold">
                      {m.label} ({m.unit})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...h.measurements].reverse().map((m) => (
                  <tr key={m.date} className="border-t border-line">
                    <td className="py-2.5 tabular-nums">{fmtDate(m.date)}</td>
                    {(Object.keys(metrics) as (keyof typeof metrics)[]).map((k) => (
                      <td key={k} className="py-2.5 text-right tabular-nums">
                        {number(m[k], 1)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
        <div className="space-y-4">
          <ChartCard title="Metas" subtitle="Acompanhe o que você combinou com o professor">
            <Goals />
          </ChartCard>
          <Panel className="p-5 text-sm text-bone/80">
            <p className="font-semibold text-bone">Próxima reavaliação</p>
            <p className="mt-1">Disponível a partir do dia 15 do próximo mês. Agende com a recepção.</p>
            <Button className="mt-4" size="sm" variant="outline" href={whatsappLink('Olá! Quero agendar minha reavaliação física.')} target="_blank" rel="noopener noreferrer">
              Agendar reavaliação
            </Button>
          </Panel>
        </div>
      </div>
    </div>
  )
}

/* ============================ CALENDÁRIO ============================ */
export function HubCalendar() {
  const h = useHub()
  const [offset, setOffset] = useState(0)
  const base = new Date(h.today.getFullYear(), h.today.getMonth() + offset, 1)
  const first = startOfWeek(base)
  const days = Array.from({ length: 42 }, (_, i) => addDays(first, i))
  const trained = new Set(h.attendance)
  const todayIso = toISODate(h.today)
  const evalDate = toISODate(new Date(h.today.getFullYear(), h.today.getMonth() + 1, 15))
  const classDay = (d: Date) => (d.getDay() === 2 || d.getDay() === 4) && toISODate(d) >= todayIso // Funcional (demo), ter/qui 18h
  const upcoming = Array.from({ length: 21 }, (_, i) => addDays(h.today, i))
    .filter(classDay)
    .slice(0, 4)
    .map((d) => ({ date: toISODate(d), title: 'Treinamento funcional', time: '18h' }))
  upcoming.push({ date: evalDate, title: 'Reavaliação física (a agendar)', time: '—' })

  return (
    <div>
      <PageTitle title="Calendário">
        <DemoTag>Compromissos fictícios</DemoTag>
      </PageTitle>
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel className="p-4 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <button type="button" onClick={() => setOffset((o) => o - 1)} className="grid size-11 place-items-center rounded-full hover:bg-bone/5" aria-label="Mês anterior">
              <ChevronLeft aria-hidden />
            </button>
            <p className="font-display text-2xl font-bold uppercase" aria-live="polite">
              {base.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </p>
            <button type="button" onClick={() => setOffset((o) => o + 1)} className="grid size-11 place-items-center rounded-full hover:bg-bone/5" aria-label="Próximo mês">
              <ChevronRight aria-hidden />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-metal">
            {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d) => (
              <span key={d} className="py-2">
                {d}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d) => {
              const iso = toISODate(d)
              const inMonth = d.getMonth() === base.getMonth()
              const t = trained.has(iso)
              const c = classDay(d)
              const ev = iso === evalDate
              return (
                <div
                  key={iso}
                  className={cn(
                    'flex aspect-square min-h-11 flex-col items-center justify-center gap-1 rounded-[6px] text-sm',
                    !inMonth && 'opacity-30',
                    t ? 'bg-flare/15 text-bone' : 'bg-ink/40',
                    iso === todayIso && 'ring-2 ring-bone',
                  )}
                  aria-label={`${fmtDate(iso)}${t ? ', treino feito' : ''}${c ? ', aula de funcional' : ''}${ev ? ', reavaliação' : ''}`}
                >
                  <span className="tabular-nums">{d.getDate()}</span>
                  <span className="flex gap-0.5" aria-hidden>
                    {t && <span className="size-1.5 rounded-full bg-flare" />}
                    {c && <span className="size-1.5 rounded-full border border-bone" />}
                    {ev && <span className="size-1.5 rotate-45 bg-warn" />}
                  </span>
                </div>
              )
            })}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-metal">
            <li className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-flare" aria-hidden /> Treino realizado</li>
            <li className="flex items-center gap-1.5"><span className="size-2 rounded-full border border-bone" aria-hidden /> Aula agendada</li>
            <li className="flex items-center gap-1.5"><span className="size-2 rotate-45 bg-warn" aria-hidden /> Avaliação</li>
          </ul>
        </Panel>
        <Panel className="p-5 md:p-6">
          <h2 className="font-display text-xl font-bold uppercase">Próximos compromissos</h2>
          <ul className="mt-4 space-y-3">
            {upcoming.map((u) => (
              <li key={u.date + u.title} className="flex items-center gap-4 rounded-[6px] border border-line p-3">
                <span className="grid w-14 shrink-0 place-items-center rounded-[4px] bg-carbon py-1.5 text-center">
                  <span className="font-display text-xl font-bold leading-none">{parseISODate(u.date).getDate()}</span>
                  <span className="text-[10px] uppercase text-metal">{parseISODate(u.date).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span>
                </span>
                <span>
                  <span className="block font-semibold">{u.title}</span>
                  <span className="flex items-center gap-1 text-sm text-metal">
                    <Clock size={13} aria-hidden /> {u.time}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <Button className="mt-5 w-full" variant="outline" size="sm" to="/" state={{ scrollTo: 'aula-experimental' }}>
            <CalendarCheck size={16} aria-hidden /> Agendar aula
          </Button>
        </Panel>
      </div>
    </div>
  )
}

/* ============================ CONQUISTAS ============================ */
export function HubChallenge() {
  const h = useHub()
  const c = h.challenge
  const ranking = [
    { name: 'Marina C.', xp: c.xp + 140 },
    { name: 'Você', xp: c.xp, me: true },
    { name: 'Rodrigo F.', xp: c.xp - 60 },
    { name: 'Paula M.', xp: c.xp - 130 },
    { name: 'Igor S.', xp: c.xp - 210 },
  ]
  return (
    <div>
      <PageTitle title="Fire Challenge">
        <p className="max-w-sm text-sm text-metal">Desafios de constância saudável. Descansar faz parte: a sequência conta semanas, não dias.</p>
      </PageTitle>

      <div className="relative overflow-hidden rounded-[12px] border border-line bg-carbon p-6 md:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 size-96 rounded-full" style={{ background: 'radial-gradient(closest-side, rgba(255,89,31,0.25), transparent 65%)' }} />
        <div className="relative flex flex-wrap items-center gap-6">
          <span className="grid size-24 place-items-center rounded-full border-2 border-flare bg-ink">
            <Flame size={44} className="text-flare" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-metal">Seu nível</p>
            <p className="display-italic text-5xl">{c.level.name}</p>
            <ProgressBar className="mt-3 max-w-md" value={c.levelProgress} label="Progresso de nível" />
            <p className="mt-2 text-sm text-metal">
              {c.xp} XP — {c.next ? `${c.next.min - c.xp} XP para ${c.next.name}` : 'nível máximo'}
            </p>
          </div>
          <ol className="flex gap-1.5" aria-label="Níveis">
            {LEVELS.map((l) => (
              <li key={l.name} title={l.name} className={cn('h-8 w-2 rounded-full', c.xp >= l.min ? 'bg-flare' : 'bg-line')}>
                <span className="sr-only">
                  {l.name} {c.xp >= l.min ? '(alcançado)' : ''}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <h2 className="mt-10 font-display text-2xl font-bold uppercase">Medalhas</h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {c.badges.map((b, i) => (
          <motion.li
            key={b.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className={cn('flex flex-col items-center rounded-[10px] border p-5 text-center', b.unlocked ? 'border-flare/40 bg-graphite' : 'border-line bg-ink')}
          >
            <span className={cn('relative grid size-16 place-items-center', b.unlocked ? 'text-ink' : 'text-metal')}>
              <svg viewBox="0 0 60 66" className="absolute inset-0 size-full" aria-hidden>
                <path d="M30 2 56 17v32L30 64 4 49V17Z" fill={b.unlocked ? 'url(#medal)' : '#1c1c1c'} stroke={b.unlocked ? '#ffc08a' : '#2b2b2b'} strokeWidth="2" />
                <defs>
                  <linearGradient id="medal" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#ff8a3d" />
                    <stop offset="1" stopColor="#c41c1c" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="relative">{b.unlocked ? <Medal size={24} aria-hidden /> : <Lock size={20} aria-hidden />}</span>
            </span>
            <p className="mt-3 font-semibold leading-tight">{b.title}</p>
            <p className="mt-1 text-xs text-metal">{b.description}</p>
            {!b.unlocked && <ProgressBar className="mt-3 w-full" value={b.progress} label={`${b.title}: ${b.current} de ${b.target}`} />}
            <p className={cn('mt-2 text-xs font-semibold', b.unlocked ? 'text-flare' : 'text-metal')}>{b.unlocked ? 'Conquistada' : `${b.current} de ${b.target}`}</p>
          </motion.li>
        ))}
      </ul>

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <Panel className="p-5 md:p-6">
          <h2 className="font-display text-xl font-bold uppercase">Participação</h2>
          <div className="mt-2 divide-y divide-line">
            <Switch checked={h.prefs.notifyChallenge} onChange={(v) => h.setPrefs({ ...h.prefs, notifyChallenge: v })} label="Notificações de desafios" description="Avisos de medalhas e metas alcançadas." />
            <Switch checked={h.prefs.publicRanking} onChange={(v) => h.setPrefs({ ...h.prefs, publicRanking: v })} label="Aparecer no ranking da academia" description="Opcional. Desligado, seu progresso fica visível só para você." />
          </div>
        </Panel>
        <Panel className="p-5 md:p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold uppercase">
            <Trophy size={20} className="text-flare" aria-hidden /> Ranking do mês
          </h2>
          {h.prefs.publicRanking ? (
            <ol className="mt-4 space-y-2">
              {ranking.map((r, i) => (
                <li key={r.name} className={cn('flex items-center gap-3 rounded-[6px] px-3 py-2.5', r.me ? 'bg-flare/10' : 'bg-ink/50')}>
                  <span className="w-6 font-display text-lg font-bold text-metal">{i + 1}</span>
                  <span className="flex-1 font-semibold">{r.name}</span>
                  <span className="text-sm tabular-nums text-metal">{r.xp} XP</span>
                </li>
              ))}
              <li className="pt-1 text-xs text-metal">Nomes fictícios. Só aparece quem ativou a participação.</li>
            </ol>
          ) : (
            <p className="mt-4 text-metal">
              <Award size={18} className="mr-1.5 inline" aria-hidden />
              Você não participa do ranking. Ative ao lado se quiser comparar sua constância com outros alunos.
            </p>
          )}
        </Panel>
      </div>
    </div>
  )
}

/* ============================ MENSALIDADE ============================ */
export function HubBilling() {
  const h = useHub()
  const plan = plans.find((p) => p.id === h.student.planId)!
  const open = h.payments.find((p) => p.status === 'aberto')
  const [pix, setPix] = useState(false)
  return (
    <div>
      <PageTitle title="Mensalidade">
        <DemoTag>Valores demonstrativos</DemoTag>
      </PageTitle>
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Panel className="p-6">
          <p className="text-sm text-metal">Seu plano</p>
          <p className="display-italic mt-1 text-5xl">{plan.name}</p>
          <p className="text-bone/75">Mensal — {money(plan.prices.mensal ?? 0)}/mês</p>
          <div className="mt-6 flex items-center gap-2 rounded-[6px] border border-ok/30 bg-ok/5 p-3 text-sm">
            <CheckCircle2 size={18} className="text-ok" aria-hidden /> <span>Situação: <strong>em dia</strong></span>
          </div>
          {open && (
            <div className="mt-5">
              <p className="text-sm text-metal">Próximo vencimento</p>
              <p className="font-display text-3xl font-bold">{fmtDate(open.due)}</p>
              <Button className="mt-4 w-full" onClick={() => setPix(true)}>
                Pagar com Pix
              </Button>
              {pix && (
                <p className="mt-3 rounded-[6px] border border-warn/30 bg-warn/5 p-3 text-sm text-bone/85" role="status">
                  Demonstração: em produção, aqui aparece o QR Code gerado pelo gateway e a baixa é automática após o pagamento.
                </p>
              )}
            </div>
          )}
        </Panel>
        <Panel className="overflow-hidden">
          <h2 className="px-6 pt-6 font-display text-xl font-bold uppercase">Histórico</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="bg-carbon text-metal">
                <tr>
                  <th scope="col" className="px-6 py-3 font-semibold">Referência</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Vencimento</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Valor</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold">Situação</th>
                </tr>
              </thead>
              <tbody>
                {h.payments.map((p) => (
                  <tr key={p.id} className="border-t border-line">
                    <td className="px-6 py-3 capitalize">{p.ref}</td>
                    <td className="px-4 py-3 tabular-nums">{fmtDate(p.due)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{money(p.value)}</td>
                    <td className="px-6 py-3 text-right">
                      {p.status === 'pago' ? (
                        <span className="inline-flex items-center gap-1 text-ok">
                          <CheckCircle2 size={14} aria-hidden /> Pago{p.method ? ` (${p.method})` : ''}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-warn">
                          <Clock size={14} aria-hidden /> Em aberto
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  )
}

/* ============================ RECEPÇÃO ============================ */
export function HubMessages() {
  const [msgs, setMsgs] = usePersistentState('hub-messages', demoMessages)
  const [text, setText] = useState('')
  const send = (e: React.FormEvent) => {
    e.preventDefault()
    const t = text.trim().slice(0, 500)
    if (!t) return
    const at = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    setMsgs((m) => [...m, { id: `u${Date.now()}`, from: 'aluno' as const, text: t, at }])
    setText('')
    setTimeout(() => setMsgs((m) => [...m, { id: `r${Date.now()}`, from: 'recepcao' as const, text: 'Mensagem recebida! A recepção responde em horário de funcionamento. (resposta automática da demonstração)', at }]), 1100)
  }
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Recepção" />
      <Panel className="flex h-[min(70vh,640px)] flex-col overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <span className="grid size-10 place-items-center rounded-full bg-carbon font-display font-bold">PF</span>
          <div>
            <p className="font-semibold">Recepção ProFire</p>
            <p className="text-xs text-metal">Conversa fictícia de demonstração</p>
          </div>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-5" role="log" aria-live="polite">
          {msgs.map((m) => (
            <div key={m.id} className={cn('flex', m.from === 'aluno' ? 'justify-end' : 'justify-start')}>
              <p className={cn('max-w-[80%] rounded-[14px] px-4 py-2.5', m.from === 'aluno' ? 'rounded-br-[4px] bg-ember-deep' : 'rounded-bl-[4px] border border-line bg-graphite')}>
                {m.text}
                <span className="mt-1 block text-right text-[11px] text-bone/60">{m.at}</span>
              </p>
            </div>
          ))}
        </div>
        <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
          <label htmlFor="hub-msg" className="sr-only">
            Mensagem para a recepção
          </label>
          <input id="hub-msg" value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva para a recepção…" className="min-h-12 flex-1 rounded-full border border-line bg-ink px-4 focus:border-flare focus:outline-none" />
          <button type="submit" disabled={!text.trim()} aria-label="Enviar" className="grid size-12 place-items-center rounded-full bg-ember-deep disabled:opacity-40">
            <Send size={18} aria-hidden />
          </button>
        </form>
      </Panel>
    </div>
  )
}

/* ============================ PERFIL ============================ */
export function HubProfile() {
  const h = useHub()
  const plan = plans.find((p) => p.id === h.student.planId)!
  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle title="Perfil" />
      <div className="grid gap-4 md:grid-cols-2">
        <Panel className="p-6">
          <div className="flex items-center gap-4">
            <span className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-ember to-flare font-display text-2xl font-bold text-ink">LA</span>
            <div>
              <p className="text-xl font-semibold">{h.student.name}</p>
              <p className="text-sm text-metal">Aluno fictício da demonstração</p>
            </div>
          </div>
          <dl className="mt-6 divide-y divide-line text-sm">
            {[
              ['E-mail', h.student.email],
              ['WhatsApp', h.student.phone],
              ['Plano', `${plan.name} (mensal)`],
              ['Aluno desde', fmtDate(h.student.memberSince)],
              ['Professora responsável', `${h.student.coach} (fictícia)`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3">
                <dt className="text-metal">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel className="p-6">
          <h2 className="font-display text-xl font-bold uppercase">Notificações</h2>
          <div className="mt-2 divide-y divide-line">
            <Switch checked={h.prefs.notifyWorkout} onChange={(v) => h.setPrefs({ ...h.prefs, notifyWorkout: v })} label="Treino" description="Ficha atualizada e lembretes." />
            <Switch checked={h.prefs.notifyChallenge} onChange={(v) => h.setPrefs({ ...h.prefs, notifyChallenge: v })} label="Conquistas" description="Medalhas e metas." />
            <Switch checked={h.prefs.notifyNotices} onChange={(v) => h.setPrefs({ ...h.prefs, notifyNotices: v })} label="Avisos da academia" description="Horários especiais e comunicados." />
            <Switch checked={h.prefs.publicRanking} onChange={(v) => h.setPrefs({ ...h.prefs, publicRanking: v })} label="Ranking público" description="Mostrar meu nível no ranking do FIRE CHALLENGE." />
          </div>
          <Button
            className="mt-6"
            variant="ghost"
            size="sm"
            onClick={() => {
              clearDemoData()
              window.location.reload()
            }}
          >
            Apagar dados desta demonstração
          </Button>
        </Panel>
      </div>
    </div>
  )
}
