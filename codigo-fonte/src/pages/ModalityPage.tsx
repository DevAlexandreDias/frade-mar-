import { Link, useParams } from 'react-router'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check as CheckIcon, MessageCircle } from 'lucide-react'
import { useModalities } from '../services/siteData'
import { goalLabels, kindLabels, periodLabels } from '../config/demo/modalities'
import { weekdayLong } from '../config/hours'
import { media, whatsappLink } from '../config/academy'
import { IllustrativeTag, Photo } from '../components/ui/Photo'
import { hourLabel } from '../lib/format'
import { useRouteAnnouncer } from '../hooks'
import { Button } from '../components/ui/Button'
import { DemoTag } from '../components/ui/primitives'
import { IntensityMeter, ModalityIcon } from '../components/ui/ModalityIcon'
import type { Goal } from '../types'
import NotFound from './NotFound'

export default function ModalityPage() {
  const { slug } = useParams()
  const [list] = useModalities()
  const active = list.filter((m) => m.active)
  const idx = active.findIndex((m) => m.slug === slug)
  const m = active[idx]
  useRouteAnnouncer(m ? `${m.name} | ProFire Academia` : 'Modalidade não encontrada | ProFire')
  if (!m) return <NotFound />

  const prev = active[(idx - 1 + active.length) % active.length]
  const next = active[(idx + 1) % active.length]
  const byDay = [1, 2, 3, 4, 5, 6, 0]
    .map((wd) => ({ wd, slots: m.slots.filter((s) => s.weekday === wd) }))
    .filter((d) => d.slots.length)
  const goals = (Object.entries(m.goals) as [Goal, number][]).filter(([, v]) => v >= 2).sort((a, b) => b[1] - a[1])

  return (
    <article className="relative overflow-hidden bg-ink pb-24 pt-[72px]">
      <div aria-hidden className="pointer-events-none absolute -right-[20vmax] -top-[20vmax] size-[70vmax] rounded-full" style={{ background: `radial-gradient(closest-side, ${m.hue}33, transparent 62%)` }} />
      <div className="container-x relative">
        <Link to="/" state={{ scrollTo: 'modalidades' }} className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-metal hover:text-bone">
          <ArrowLeft size={16} aria-hidden /> Todas as modalidades
        </Link>

        <header className="mt-10 grid gap-10 border-b border-line pb-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="grid size-16 place-items-center rounded-full border border-line" style={{ color: m.hue }}>
              <ModalityIcon icon={m.icon} size={28} />
            </motion.span>
            <h1 className="display-italic mt-6 text-[clamp(3.4rem,10vw,9rem)]" style={{ textShadow: `0 0 80px ${m.hue}55` }}>
              {m.name}
            </h1>
            <p className="mt-5 text-2xl text-bone/90">{m.tagline}</p>
          </div>
          <div className="space-y-4">
            <p className="text-lg leading-relaxed text-bone/80">{m.description}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <IntensityMeter level={m.intensity} color={m.hue} />
              <span className="text-sm text-metal">{kindLabels[m.kind]}</span>
              {m.status === 'a-confirmar' && <DemoTag>A confirmar com a ProFire</DemoTag>}
            </div>
          </div>
        </header>

        {media.modalities[m.slug]?.src && (
          <motion.figure
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
            className="relative mt-10 aspect-[4/3] overflow-hidden rounded-[2px] bg-carbon sm:aspect-[21/9]"
          >
            <Photo
              photo={media.modalities[m.slug]}
              sizes="(min-width: 1440px) 1312px, 100vw"
              widths={[640, 1024, 1600, 2200]}
              className="absolute inset-0 size-full object-cover grayscale contrast-[1.1]"
              fallback={<span className="knurl absolute inset-0" />}
            />
            <span aria-hidden className="absolute inset-0 mix-blend-color" style={{ background: m.hue, opacity: 0.38 }} />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
            {media.modalities[m.slug].illustrative && <IllustrativeTag className="absolute bottom-4 left-4" />}
          </motion.figure>
        )}

        <div className="mt-14 grid gap-14 lg:grid-cols-3">
          <section aria-labelledby="beneficios">
            <h2 id="beneficios" className="font-display text-2xl font-bold uppercase">
              Benefícios
            </h2>
            <ul className="mt-5 space-y-3">
              {m.benefits.map((b) => (
                <li key={b} className="flex gap-3 text-bone/90">
                  <CheckIcon size={18} className="mt-1 shrink-0" style={{ color: m.hue }} aria-hidden /> {b}
                </li>
              ))}
            </ul>
            <h3 className="mt-10 font-display text-xl font-bold uppercase">Combina com</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {goals.map(([g]) => (
                <li key={g} className="rounded-full border border-line px-3 py-1.5 text-sm text-bone/85">
                  {goalLabels[g]}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="horarios-mod" className="lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="horarios-mod" className="font-display text-2xl font-bold uppercase">
                Horários
              </h2>
              {m.demoSchedule && <DemoTag>Horários demonstrativos</DemoTag>}
            </div>
            {byDay.length ? (
              <div className="mt-5 overflow-hidden rounded-[6px] border border-line">
                <table className="w-full text-left">
                  <caption className="sr-only">Horários de {m.name}</caption>
                  <tbody>
                    {byDay.map((d) => (
                      <tr key={d.wd} className="border-b border-line last:border-0">
                        <th scope="row" className="bg-graphite px-5 py-4 font-medium">
                          {weekdayLong[d.wd]}
                        </th>
                        <td className="px-5 py-4">
                          <span className="flex flex-wrap gap-2">
                            {d.slots.map((s) => (
                              <span key={s.start} className="rounded-[3px] bg-carbon px-2.5 py-1 text-sm tabular-nums">
                                {hourLabel(s.start)} – {hourLabel(s.end)}
                              </span>
                            ))}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-5 text-bone/80">
                Disponível durante o horário de funcionamento da academia, nos períodos: {m.periods.map((p) => periodLabels[p].toLowerCase()).join(', ')}. A recepção confirma a disponibilidade.
              </p>
            )}

            <div className="mt-10 flex flex-wrap gap-3">
              <Button to="/" state={{ scrollTo: 'aula-experimental', modality: m.slug }} magnetic>
                Tenho interesse
              </Button>
              <Button href={whatsappLink(`Olá! Tenho interesse em ${m.name} na ProFire. Pode me passar mais informações?`)} target="_blank" rel="noopener noreferrer" variant="outline">
                <MessageCircle size={18} aria-hidden /> Perguntar no WhatsApp
              </Button>
            </div>
          </section>
        </div>

        <nav aria-label="Outras modalidades" className="mt-24 grid grid-cols-2 border-t border-line">
          <Link to={`/modalidades/${prev.slug}`} className="group flex flex-col gap-2 py-8 pr-4">
            <span className="flex items-center gap-2 text-sm text-metal">
              <ArrowLeft size={14} aria-hidden /> Anterior
            </span>
            <span className="display text-[clamp(1.6rem,4vw,3rem)] transition-colors group-hover:text-flare">{prev.name}</span>
          </Link>
          <Link to={`/modalidades/${next.slug}`} className="group flex flex-col items-end gap-2 border-l border-line py-8 pl-4 text-right">
            <span className="flex items-center gap-2 text-sm text-metal">
              Próxima <ArrowRight size={14} aria-hidden />
            </span>
            <span className="display text-[clamp(1.6rem,4vw,3rem)] transition-colors group-hover:text-flare">{next.name}</span>
          </Link>
        </nav>
      </div>
    </article>
  )
}
