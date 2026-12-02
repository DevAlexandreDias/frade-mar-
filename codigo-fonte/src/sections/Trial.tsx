import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { CalendarPlus, CheckCircle2, Loader2, MessageCircle } from 'lucide-react'
import { useHours, useModalities } from '../services/siteData'
import { leadRepository } from '../services/leads/leads'
import { academy, whatsappLink } from '../config/academy'
import { rangesFor, zonedParts } from '../lib/hours'
import { hourLabel, isValidPhone, maskPhone, cn } from '../lib/format'
import { periodLabels } from '../config/demo/modalities'
import { Button } from '../components/ui/Button'
import { Check, DemoTag, Field } from '../components/ui/primitives'
import { ModalityIcon } from '../components/ui/ModalityIcon'
import type { Modality, Period, WeeklyHours } from '../types'

interface DayOption {
  iso: string
  weekday: number
  label: string
  short: string
}

const toMin = (s: string) => {
  const [h, m] = s.split(':').map(Number)
  return h * 60 + m
}
const toHHMM = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Horários SIMULADOS: turmas da modalidade ou janelas de 1h dentro do funcionamento. */
export function slotsFor(m: Modality, day: DayOption, hours: WeeklyHours, nowMin: number | null) {
  const { ranges } = rangesFor(hours, day.iso, day.weekday)
  if (!ranges.length) return []
  let starts: { start: string; end: string }[]
  if (m.slots.length) {
    starts = m.slots.filter((s) => s.weekday === day.weekday).map((s) => ({ start: s.start, end: s.end }))
    starts = starts.filter((s) => ranges.some((r) => toMin(s.start) >= toMin(r.open) && toMin(s.end) <= toMin(r.close)))
  } else {
    starts = []
    for (const r of ranges) {
      for (let t = Math.ceil(toMin(r.open) / 60) * 60; t + 60 <= toMin(r.close); t += 60) starts.push({ start: toHHMM(t), end: toHHMM(t + 60) })
    }
  }
  return starts.map((s) => {
    const min = toMin(s.start)
    const past = nowMin !== null && min <= nowMin + 60
    const full = hash(`${m.slug}${day.iso}${s.start}`) % 6 === 0
    const period: Period = min < 12 * 60 ? 'manha' : min < 18 * 60 ? 'tarde' : 'noite'
    return { ...s, period, available: !past && !full, reason: past ? 'Encerrado' : full ? 'Lotado' : '' }
  })
}

function buildDays(timeZone: string): DayOption[] {
  const today = zonedParts(new Date(), timeZone)
  const [y, mo, d] = today.isoDate.split('-').map(Number)
  return Array.from({ length: 14 }, (_, i) => {
    const dt = new Date(Date.UTC(y, mo - 1, d + i, 12))
    const iso = dt.toISOString().slice(0, 10)
    return {
      iso,
      weekday: dt.getUTCDay(),
      label: i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' }).format(dt).replace('.', ''),
      short: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' }).format(dt),
    }
  })
}

function icsFile(title: string, iso: string, start: string, end: string) {
  const dt = (t: string) => `${iso.replace(/-/g, '')}T${t.replace(':', '')}00`
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ProFire//Aula experimental//PT-BR',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@profire`,
    `DTSTART;TZID=${academy.timezone}:${dt(start)}`,
    `DTEND;TZID=${academy.timezone}:${dt(end)}`,
    `SUMMARY:${title}`,
    `LOCATION:ProFire — ${academy.neighborhood}, ${academy.city} - ${academy.state}`,
    'DESCRIPTION:Pré-agendamento sujeito à confirmação da academia.',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'aula-experimental-profire.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Trial({ initialModality }: { initialModality?: string }) {
  const [modalities] = useModalities()
  const [hours] = useHours()
  const options = modalities.filter((m) => m.active && m.slug !== 'acompanhamento')
  const days = useMemo(() => buildDays(academy.timezone), [])
  const [mod, setMod] = useState<string | null>(initialModality ?? null)
  const [day, setDay] = useState<DayOption | null>(null)
  const [slot, setSlot] = useState<{ start: string; end: string } | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<{ name?: string; phone?: string; consent?: string }>({})
  const [state, setState] = useState<'form' | 'sending' | 'done'>('form')

  useEffect(() => {
    if (initialModality) {
      setMod(initialModality)
      setDay(null)
      setSlot(null)
      setState('form')
    }
  }, [initialModality])

  const modality = options.find((m) => m.slug === mod) ?? null
  const now = zonedParts(new Date(), academy.timezone)
  const slots = modality && day ? slotsFor(modality, day, hours, day.iso === now.isoDate ? now.minutes : null) : []

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (name.trim().length < 2) errs.name = 'Informe seu nome.'
    if (!isValidPhone(phone)) errs.phone = 'Informe um telefone com DDD, ex.: (83) 98888-7777.'
    if (!consent) errs.consent = 'Para a recepção confirmar sua aula, precisamos da sua autorização de contato.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setState('sending')
    await new Promise((r) => setTimeout(r, 650))
    leadRepository.create({
      source: 'aula-experimental',
      stage: 'experimental',
      name: name.trim(),
      phone,
      interest: modality!.name,
      summary: `Pré-agendamento ${day!.short} às ${hourLabel(slot!.start)}`,
    })
    setState('done')
  }

  const reset = () => {
    setState('form')
    setDay(null)
    setSlot(null)
  }

  const waMsg =
    modality && day && slot
      ? `Olá, ProFire! Fiz um pré-agendamento de aula experimental pelo site.\nModalidade: ${modality.name}\nData: ${day.short} (${day.label})\nHorário: ${hourLabel(slot.start)}\nNome: ${name}`
      : ''

  return (
    <section id="aula-experimental" aria-labelledby="trial-title" className="relative overflow-hidden bg-graphite py-24 md:py-36">
      <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <div>
          <h2 id="trial-title" className="display text-[length:var(--text-col)]">
            Aula experimental
          </h2>
          <p className="mt-6 max-w-[36ch] text-xl text-bone/85">Escolha a modalidade, o dia e o horário. A recepção confirma com você pelo WhatsApp.</p>
          <div className="mt-6">
            <DemoTag>Disponibilidade simulada</DemoTag>
            <p className="mt-2 max-w-[44ch] text-sm text-metal">
              Na demonstração, os horários livres são simulados a partir do horário de funcionamento. O agendamento definitivo depende da confirmação da academia.
            </p>
          </div>
        </div>

        <div className="min-w-0 rounded-[6px] border border-line bg-ink/60 p-5 md:p-8">
          <AnimatePresence mode="wait" initial={false}>
            {state !== 'done' ? (
              <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -12 }} className="space-y-9">
                <fieldset>
                  <legend className="flex items-center gap-3 font-display text-xl font-bold uppercase">
                    <span className="grid size-7 place-items-center rounded-full bg-bone text-sm text-ink">1</span> Modalidade
                  </legend>
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {options.map((m) => (
                      <button
                        key={m.slug}
                        type="button"
                        aria-pressed={mod === m.slug}
                        onClick={() => {
                          setMod(m.slug)
                          setSlot(null)
                        }}
                        className={cn(
                          'flex min-h-14 items-center gap-2.5 rounded-[4px] border px-3 text-left text-sm font-semibold transition-colors',
                          mod === m.slug ? 'border-flare bg-flare/10 text-bone' : 'border-line text-bone/80 hover:border-metal',
                        )}
                      >
                        <span style={{ color: m.hue }}>
                          <ModalityIcon icon={m.icon} size={18} />
                        </span>
                        {m.name}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset disabled={!modality} className="disabled:opacity-40">
                  <legend className="flex items-center gap-3 font-display text-xl font-bold uppercase">
                    <span className="grid size-7 place-items-center rounded-full bg-bone text-sm text-ink">2</span> Data
                  </legend>
                  <div className="scrollbar-none -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 md:-mx-8 md:px-8">
                    {days.map((d) => {
                      const has = modality ? slotsFor(modality, d, hours, d.iso === now.isoDate ? now.minutes : null).some((x) => x.available) : true
                      return (
                        <button
                          key={d.iso}
                          type="button"
                          disabled={!has}
                          aria-pressed={day?.iso === d.iso}
                          onClick={() => {
                            setDay(d)
                            setSlot(null)
                          }}
                          className={cn(
                            'flex min-h-16 min-w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-[4px] border px-3 transition-colors disabled:cursor-not-allowed disabled:opacity-30',
                            day?.iso === d.iso ? 'border-flare bg-flare/10' : 'border-line hover:border-metal',
                          )}
                          aria-label={`${d.label}, ${d.short}${has ? '' : ' — sem horários'}`}
                        >
                          <span className="text-xs font-semibold capitalize text-metal">{d.label}</span>
                          <span className="font-display text-xl font-bold">{d.short}</span>
                        </button>
                      )
                    })}
                  </div>
                </fieldset>

                <fieldset disabled={!day} className="disabled:opacity-40">
                  <legend className="flex items-center gap-3 font-display text-xl font-bold uppercase">
                    <span className="grid size-7 place-items-center rounded-full bg-bone text-sm text-ink">3</span> Horário
                  </legend>
                  {day && !slots.length && <p className="mt-4 text-metal">Sem horários para esta data. Escolha outro dia.</p>}
                  {(['manha', 'tarde', 'noite'] as Period[]).map((p) => {
                    const list = slots.filter((s) => s.period === p)
                    if (!list.length) return null
                    return (
                      <div key={p} className="mt-4">
                        <p className="mb-2 text-sm text-metal">{periodLabels[p]}</p>
                        <div className="flex flex-wrap gap-2">
                          {list.map((s) => (
                            <button
                              key={s.start}
                              type="button"
                              disabled={!s.available}
                              aria-pressed={slot?.start === s.start}
                              onClick={() => setSlot(s)}
                              className={cn(
                                'min-h-11 min-w-20 rounded-[4px] border px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:line-through disabled:opacity-35',
                                slot?.start === s.start ? 'border-flare bg-flare text-ink' : 'border-line hover:border-metal',
                              )}
                              aria-label={`${hourLabel(s.start)}${s.reason ? ` — ${s.reason}` : ''}`}
                            >
                              {hourLabel(s.start)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </fieldset>

                <fieldset disabled={!slot} className="space-y-4 disabled:opacity-40">
                  <legend className="flex items-center gap-3 font-display text-xl font-bold uppercase">
                    <span className="grid size-7 place-items-center rounded-full bg-bone text-sm text-ink">4</span> Seus dados
                  </legend>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nome" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name && name.trim().length < 2 && setErrors((x) => ({ ...x, name: 'Informe seu nome.' }))} error={errors.name} maxLength={80} />
                    <Field label="WhatsApp" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(83) 98888-7777" value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))} error={errors.phone} />
                  </div>
                  <Check checked={consent} onChange={setConsent}>
                    Autorizo a ProFire a entrar em contato para confirmar esta aula. Seus dados são usados só para isso — veja a{' '}
                    <Link to="/privacidade" className="text-flare underline underline-offset-2">
                      política de privacidade
                    </Link>
                    .
                  </Check>
                  {errors.consent && (
                    <p className="text-sm text-flare" role="alert">
                      {errors.consent}
                    </p>
                  )}
                </fieldset>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                  <p className="text-sm text-metal">
                    {modality && day && slot ? `${modality.name} — ${day.short}, ${hourLabel(slot.start)}` : 'Complete as etapas acima.'}
                  </p>
                  <Button type="submit" disabled={!slot || state === 'sending'}>
                    {state === 'sending' ? <Loader2 className="animate-spin" size={18} aria-hidden /> : null}
                    {state === 'sending' ? 'Enviando…' : 'Solicitar agendamento'}
                  </Button>
                </div>
              </motion.form>
            ) : (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} role="status">
                <CheckCircle2 size={44} className="text-ok" aria-hidden />
                <h3 className="display mt-5 text-[clamp(2rem,4vw,3rem)]">Pré-agendamento registrado</h3>
                <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-line py-5 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-metal">Modalidade</dt>
                    <dd className="font-semibold">{modality?.name}</dd>
                  </div>
                  <div>
                    <dt className="text-metal">Data</dt>
                    <dd className="font-semibold">
                      {day?.short} ({day?.label})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-metal">Horário</dt>
                    <dd className="font-semibold">{slot && hourLabel(slot.start)}</dd>
                  </div>
                </dl>
                <p className="mt-5 text-bone/80">
                  A recepção vai confirmar a disponibilidade com você. Para agilizar, envie a confirmação pelo WhatsApp.
                </p>
                <p className="mt-2 text-sm text-metal">Demonstração: os horários foram simulados e nenhuma vaga foi reservada de fato.</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button href={whatsappLink(waMsg)} target="_blank" rel="noopener noreferrer">
                    <MessageCircle size={18} aria-hidden /> Enviar pelo WhatsApp
                  </Button>
                  <Button variant="outline" onClick={() => slot && day && modality && icsFile(`Aula experimental — ${modality.name} (ProFire)`, day.iso, slot.start, slot.end)}>
                    <CalendarPlus size={18} aria-hidden /> Adicionar à agenda
                  </Button>
                  <Button variant="ghost" onClick={reset}>
                    Agendar outra
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
