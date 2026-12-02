import { AtSign, ExternalLink, MapPin, MessageCircle } from 'lucide-react'
import { academy, mapsLink, whatsappLink } from '../config/academy'
import { weekdayLong } from '../config/hours'
import { useHours } from '../services/siteData'
import { useNow } from '../hooks'
import { describeRanges, getOpenStatus, zonedParts } from '../lib/hours'
import { fmtDate } from '../lib/dates'
import { Button } from '../components/ui/Button'
import { StatusDot } from '../components/ui/primitives'
import { cn } from '../lib/format'

export function HoursLocation() {
  const [hours] = useHours()
  const now = useNow()
  const status = getOpenStatus(hours, now, academy.timezone)
  const today = zonedParts(now, academy.timezone).weekday
  const order = [1, 2, 3, 4, 5, 6, 0]
  const upcoming = hours.special.filter((s) => s.date >= zonedParts(now, academy.timezone).isoDate)

  return (
    <section id="horarios" aria-labelledby="horarios-title" className="relative bg-graphite py-24 md:py-36">
      <div className="container-x grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 id="horarios-title" className="display text-[length:var(--text-col)]">
            Horários e localização
          </h2>
          <div className={cn('mt-10 flex items-center gap-4 rounded-[6px] border p-5', status.open ? 'border-ok/30 bg-ok/5' : 'border-line bg-ink/40')} aria-live="polite">
            <StatusDot open={status.open} className="size-3.5" />
            <div>
              <p className="font-display text-2xl font-bold uppercase">{status.headline}</p>
              <p className="text-bone/75">
                {status.detail}
                {status.special && ` — ${status.special}`}
              </p>
            </div>
          </div>
          <table className="mt-8 w-full text-left">
            <caption className="sr-only">Horário de funcionamento por dia da semana</caption>
            <tbody>
              {order.map((wd) => (
                <tr key={wd} className={cn('border-b border-line', wd === today && 'text-bone')}>
                  <th scope="row" className={cn('py-3.5 pr-4 font-medium', wd === today ? 'text-bone' : 'text-bone/70')}>
                    {weekdayLong[wd]}
                    {wd === today && <span className="ml-2 rounded-full bg-bone px-2 py-0.5 text-xs font-bold text-ink">hoje</span>}
                  </th>
                  <td className={cn('py-3.5 text-right tabular-nums', wd === today ? 'font-semibold' : 'text-bone/70')}>{describeRanges(hours.days[wd])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-6 text-sm text-metal">
            <p className="font-semibold text-bone/85">Feriados e datas especiais</p>
            {upcoming.length ? (
              <ul className="mt-2 space-y-1">
                {upcoming.map((s) => (
                  <li key={s.date}>
                    {fmtDate(s.date)} — {s.label}: {describeRanges(s.ranges)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1">Nenhuma alteração cadastrada. Em feriados, confirme com a recepção.</p>
            )}
            <p className="mt-3">Horário de Brasília/João Pessoa (UTC−3).</p>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="relative min-h-[22rem] flex-1 overflow-hidden rounded-[6px] border border-line bg-ink">
            {academy.address ? (
              <iframe
                title={`Mapa: ${academy.fullName}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(`${academy.address}, ${academy.city} - ${academy.state}`)}&output=embed`}
                className="absolute inset-0 size-full grayscale invert-[0.9] hue-rotate-180"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <MapPlaceholder />
            )}
          </div>
          <div className="mt-6 space-y-2">
            <p className="flex items-center gap-2 text-lg">
              <MapPin size={18} className="text-flare" aria-hidden /> {academy.address ?? academy.neighborhood}, {academy.city} — {academy.state}
            </p>
            {!academy.address && <p className="text-sm text-metal">Endereço completo em confirmação. O mapa é ativado assim que o endereço for validado com a academia.</p>}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={mapsLink()} target="_blank" rel="noopener noreferrer" variant="outline">
              <ExternalLink size={16} aria-hidden /> Abrir no Google Maps
            </Button>
            <Button href={whatsappLink('Olá! Pode me enviar a localização da ProFire?')} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} aria-hidden /> {academy.whatsapp.display}
            </Button>
            <Button href={academy.instagram.url} target="_blank" rel="noopener noreferrer" variant="ghost">
              <AtSign size={16} aria-hidden /> {academy.instagram.handle}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Mapa estilizado (sem dados geográficos reais) enquanto o endereço não é confirmado. */
function MapPlaceholder() {
  return (
    <div className="absolute inset-0" aria-hidden>
      <svg className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 600 400">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="#1f1f1f" strokeWidth="1" />
          </pattern>
          <radialGradient id="pin-glow">
            <stop offset="0" stopColor="#e52222" stopOpacity="0.5" />
            <stop offset="1" stopColor="#e52222" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="600" height="400" fill="url(#grid)" />
        <path d="M-20 260 C 120 220, 200 300, 330 240 S 520 140, 640 180" stroke="#2b2b2b" strokeWidth="14" fill="none" />
        <path d="M180 -20 C 220 120, 260 200, 240 420" stroke="#232323" strokeWidth="9" fill="none" />
        <path d="M420 -20 L 380 420" stroke="#232323" strokeWidth="6" fill="none" />
        <circle cx="300" cy="200" r="90" fill="url(#pin-glow)" />
      </svg>
      <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center">
        <span className="rounded-[3px] bg-bone px-3 py-1.5 font-display text-sm font-bold uppercase text-ink">ProFire Bancários</span>
        <span className="h-6 w-px bg-bone" />
        <span className="size-3 rounded-full bg-ember ring-4 ring-ember/30" />
      </div>
    </div>
  )
}
