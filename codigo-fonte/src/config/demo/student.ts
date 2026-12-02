import type { SetLog, WorkoutDay } from '../../types'
import { addDays, toISODate } from '../../lib/dates'

/**
 * ALUNO FICTÍCIO DO PROFIRE HUB — todos os dados abaixo são inventados para a demonstração.
 * As datas são geradas a partir de "hoje" para a demo parecer sempre atual.
 */
export const demoStudent = {
  id: 'demo-aluno',
  name: 'Lucas Andrade',
  firstName: 'Lucas',
  email: 'lucas.demo@exemplo.com',
  phone: '(83) 90000-0000',
  planId: 'pro',
  billing: 'mensal' as const,
  memberSince: '2026-03-02',
  coach: 'Ana Lima',
  weeklyTarget: 4,
}

export const workoutPlan: WorkoutDay[] = [
  {
    id: 'A',
    label: 'Treino A',
    focus: 'Peito, ombros e tríceps',
    exercises: [
      { id: 'supino', name: 'Supino reto com barra', muscles: ['peito', 'triceps', 'ombros'], sets: 4, reps: '8–10', load: 55, rest: '90s' },
      { id: 'supino-inc', name: 'Supino inclinado com halteres', muscles: ['peito', 'ombros'], sets: 3, reps: '10', load: 18, rest: '75s', notes: 'Carga por halter' },
      { id: 'desenv', name: 'Desenvolvimento com halteres', muscles: ['ombros', 'triceps'], sets: 3, reps: '10', load: 16, rest: '75s' },
      { id: 'elev-lat', name: 'Elevação lateral', muscles: ['ombros'], sets: 3, reps: '12–15', load: 8, rest: '60s' },
      { id: 'triceps-polia', name: 'Tríceps na polia', muscles: ['triceps'], sets: 3, reps: '12', load: 25, rest: '60s' },
      { id: 'prancha', name: 'Prancha', muscles: ['abdomen', 'obliquos'], sets: 3, reps: '40s', rest: '45s' },
    ],
  },
  {
    id: 'B',
    label: 'Treino B',
    focus: 'Costas e bíceps',
    exercises: [
      { id: 'puxada', name: 'Puxada frontal', muscles: ['costas', 'biceps'], sets: 4, reps: '10', load: 55, rest: '90s' },
      { id: 'remada', name: 'Remada curvada', muscles: ['costas', 'trapezio', 'biceps'], sets: 4, reps: '8–10', load: 40, rest: '90s' },
      { id: 'remada-baixa', name: 'Remada baixa', muscles: ['costas'], sets: 3, reps: '12', load: 50, rest: '75s' },
      { id: 'encolhimento', name: 'Encolhimento com halteres', muscles: ['trapezio'], sets: 3, reps: '12', load: 20, rest: '60s' },
      { id: 'rosca', name: 'Rosca direta', muscles: ['biceps', 'antebraco'], sets: 3, reps: '10', load: 24, rest: '60s' },
      { id: 'martelo', name: 'Rosca martelo', muscles: ['biceps', 'antebraco'], sets: 3, reps: '12', load: 12, rest: '60s' },
    ],
  },
  {
    id: 'C',
    label: 'Treino C',
    focus: 'Pernas e core',
    exercises: [
      { id: 'agachamento', name: 'Agachamento livre', muscles: ['quadriceps', 'gluteos', 'lombar'], sets: 4, reps: '8', load: 75, rest: '120s' },
      { id: 'leg-press', name: 'Leg press 45°', muscles: ['quadriceps', 'gluteos'], sets: 4, reps: '12', load: 160, rest: '90s' },
      { id: 'stiff', name: 'Stiff', muscles: ['posteriores', 'gluteos', 'lombar'], sets: 3, reps: '10', load: 40, rest: '90s' },
      { id: 'extensora', name: 'Cadeira extensora', muscles: ['quadriceps'], sets: 3, reps: '12', load: 45, rest: '60s' },
      { id: 'flexora', name: 'Mesa flexora', muscles: ['posteriores'], sets: 3, reps: '12', load: 35, rest: '60s' },
      { id: 'panturrilha', name: 'Panturrilha em pé', muscles: ['panturrilhas'], sets: 4, reps: '15', load: 60, rest: '45s' },
      { id: 'obliquo', name: 'Abdominal oblíquo', muscles: ['obliquos', 'abdomen'], sets: 3, reps: '15', rest: '45s' },
    ],
  },
]

/** Gerador pseudoaleatório determinístico (mulberry32) para a demo ser estável entre recarregamentos. */
function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Dias de treino nas últimas ~10 semanas (inclui hoje se for dia útil). */
export function buildAttendance(today: Date): string[] {
  const rand = rng(42)
  const days: string[] = []
  for (let i = 70; i >= 1; i--) {
    const d = addDays(today, -i)
    const wd = d.getDay()
    const base = wd === 0 ? 0.08 : wd === 6 ? 0.25 : 0.62
    // consistência crescente nas últimas semanas
    const boost = i < 21 ? 0.12 : 0
    if (rand() < base + boost) days.push(toISODate(d))
  }
  return days
}

const tracked = ['supino', 'agachamento', 'puxada', 'remada'] as const
const startLoads: Record<(typeof tracked)[number], number> = { supino: 42, agachamento: 58, puxada: 45, remada: 30 }
const endLoads: Record<(typeof tracked)[number], number> = { supino: 55, agachamento: 75, puxada: 55, remada: 40 }

export function buildSetLogs(today: Date): SetLog[] {
  const rand = rng(7)
  const logs: SetLog[] = []
  const weeks = 10
  for (let w = weeks; w >= 1; w--) {
    const date = toISODate(addDays(today, -w * 7 + 2))
    const progress = (weeks - w) / (weeks - 1)
    for (const ex of tracked) {
      const raw = startLoads[ex] + (endLoads[ex] - startLoads[ex]) * progress
      const load = Math.round((raw + (rand() - 0.5) * 2) / 2.5) * 2.5
      logs.push({ id: `${ex}-${w}`, date, exerciseId: ex, load, reps: 8 + Math.round(rand() * 2) })
    }
  }
  return logs
}

export function buildMeasurements(today: Date) {
  const months = 6
  const out: { date: string; weight: number; waist: number; chest: number; arm: number; thigh: number }[] = []
  for (let m = months - 1; m >= 0; m--) {
    const d = new Date(today.getFullYear(), today.getMonth() - m, 5)
    const t = (months - 1 - m) / (months - 1)
    out.push({
      date: toISODate(d),
      weight: +(76.8 + t * 3.1).toFixed(1),
      waist: +(85 - t * 2.4).toFixed(1),
      chest: +(97 + t * 3.5).toFixed(1),
      arm: +(33 + t * 2.1).toFixed(1),
      thigh: +(55 + t * 2.6).toFixed(1),
    })
  }
  return out
}

export function buildPayments(today: Date) {
  const value = 15990
  const list: { id: string; ref: string; due: string; value: number; status: 'pago' | 'aberto'; method?: string }[] = []
  for (let m = 5; m >= 0; m--) {
    const due = new Date(today.getFullYear(), today.getMonth() - m, 10)
    const isCurrent = due >= new Date(today.getFullYear(), today.getMonth(), today.getDate())
    list.push({
      id: `p${m}`,
      ref: due.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }),
      due: toISODate(due),
      value,
      status: isCurrent ? 'aberto' : 'pago',
      method: isCurrent ? undefined : m % 2 ? 'Pix' : 'Cartão de crédito',
    })
  }
  if (!list.some((p) => p.status === 'aberto')) {
    const due = new Date(today.getFullYear(), today.getMonth() + 1, 10)
    list.push({ id: 'next', ref: due.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }), due: toISODate(due), value, status: 'aberto' })
  }
  return list.reverse()
}

export const demoNotifications = [
  { id: 'n1', title: 'Ficha atualizada', body: 'Ana Lima ajustou as cargas do Treino A.', when: 'hoje', kind: 'treino' as const },
  { id: 'n2', title: 'Conquista desbloqueada', body: 'Você completou 10 treinos registrados.', when: 'ontem', kind: 'conquista' as const },
  { id: 'n3', title: 'Reavaliação física', body: 'Sua próxima avaliação pode ser agendada a partir do dia 15.', when: '3 dias', kind: 'aviso' as const },
  { id: 'n4', title: 'Horário especial', body: 'Confira os horários de feriado no site da ProFire.', when: '1 semana', kind: 'aviso' as const },
]

export const demoMessages = [
  { id: 'm1', from: 'recepcao' as const, text: 'Oi, Lucas! Sua ficha nova já está no app. Qualquer dúvida, é só chamar.', at: '09:12' },
  { id: 'm2', from: 'aluno' as const, text: 'Valeu! Posso trocar o horário da avaliação para quinta?', at: '09:20' },
  { id: 'm3', from: 'recepcao' as const, text: 'Pode sim. Deixamos pré-reservado quinta às 16h. Confirma?', at: '09:24' },
]
