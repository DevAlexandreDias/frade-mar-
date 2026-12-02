import type { TimeRange, WeeklyHours } from '../types'
import { hourLabel } from './format'
import { weekdayNames } from '../config/hours'

/** Partes de data/hora no fuso da academia, independente do fuso do visitante. */
export function zonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const wdMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
  return {
    isoDate: `${get('year')}-${get('month')}-${get('day')}`,
    weekday: wdMap[get('weekday')],
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  }
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function shiftISO(iso: string, days: number) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + days))
  return dt.toISOString().slice(0, 10)
}

/** Faixas de um dia específico, considerando feriados/horários especiais. */
export function rangesFor(hours: WeeklyHours, isoDate: string, weekday: number): { ranges: TimeRange[]; special?: string } {
  const sp = hours.special.find((s) => s.date === isoDate)
  if (sp) return { ranges: sp.ranges, special: sp.label }
  return { ranges: hours.days[weekday] ?? [] }
}

export interface OpenStatus {
  open: boolean
  /** "Aberta agora" | "Fechada agora" | "Fecha em breve" */
  headline: string
  /** "Fecha às 22h" · "Abre hoje às 14h" · "Abre amanhã às 5h30" */
  detail: string
  minutesToClose?: number
  special?: string
}

export function getOpenStatus(hours: WeeklyHours, now: Date, timeZone: string): OpenStatus {
  const { isoDate, weekday, minutes } = zonedParts(now, timeZone)
  const today = rangesFor(hours, isoDate, weekday)

  for (const r of today.ranges) {
    const o = toMin(r.open)
    const c = toMin(r.close)
    if (minutes >= o && minutes < c) {
      const left = c - minutes
      return {
        open: true,
        headline: left <= 45 ? 'Fecha em breve' : 'Aberta agora',
        detail: left <= 45 ? `Fecha às ${hourLabel(r.close)} (em ${left} min)` : `Fecha às ${hourLabel(r.close)}`,
        minutesToClose: left,
        special: today.special,
      }
    }
  }

  // Próxima abertura: hoje mais tarde ou nos próximos 7 dias
  const laterToday = today.ranges.find((r) => toMin(r.open) > minutes)
  if (laterToday) {
    return { open: false, headline: 'Fechada agora', detail: `Abre hoje às ${hourLabel(laterToday.open)}`, special: today.special }
  }
  for (let i = 1; i <= 7; i++) {
    const iso = shiftISO(isoDate, i)
    const wd = (weekday + i) % 7
    const day = rangesFor(hours, iso, wd)
    if (day.ranges.length) {
      const when = i === 1 ? 'amanhã' : weekdayNames[wd]
      return {
        open: false,
        headline: 'Fechada agora',
        detail: `Abre ${when} às ${hourLabel(day.ranges[0].open)}`,
        special: today.special,
      }
    }
  }
  return { open: false, headline: 'Fechada agora', detail: 'Consulte a recepção', special: today.special }
}

/** "8h às 12h e 14h às 17h" */
export function describeRanges(ranges: TimeRange[]) {
  if (!ranges.length) return 'fechado'
  return ranges.map((r) => `${hourLabel(r.open)} às ${hourLabel(r.close)}`).join(' e ')
}

/** Linhas agrupadas para exibição: "Segunda a sexta", "Sábado", "Domingo" */
export function groupedSchedule(hours: WeeklyHours) {
  const order = [1, 2, 3, 4, 5, 6, 0]
  const labels = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
  const rows: { label: string; text: string; days: number[] }[] = []
  order.forEach((wd, i) => {
    const text = describeRanges(hours.days[wd])
    const last = rows[rows.length - 1]
    if (last && last.text === text) {
      last.days.push(wd)
      last.label = `${last.label.split(' a ')[0]} a ${labels[i].toLowerCase()}`
    } else rows.push({ label: labels[i], text, days: [wd] })
  })
  return rows
}
