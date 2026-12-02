import { addDays, parseISODate, startOfWeek, toISODate } from './dates'

/**
 * FIRE CHALLENGE — gamificação por constância saudável.
 * Regras simples e transparentes; nada de ranking obrigatório nem incentivo a excesso
 * (dias de descanso não quebram a sequência semanal).
 */
export const LEVELS = [
  { name: 'Faísca', min: 0 },
  { name: 'Chama', min: 150 },
  { name: 'Brasa', min: 400 },
  { name: 'Incandescente', min: 800 },
  { name: 'Fogo Pro', min: 1400 },
]

export interface Badge {
  id: string
  title: string
  description: string
  progress: number // 0–1
  current: number
  target: number
  unlocked: boolean
}

export function weeklyCounts(attendance: string[], today: Date, weeks = 10) {
  const set = new Set(attendance)
  const start = startOfWeek(today)
  return Array.from({ length: weeks }, (_, i) => {
    const ws = addDays(start, -(weeks - 1 - i) * 7)
    let n = 0
    for (let d = 0; d < 7; d++) if (set.has(toISODate(addDays(ws, d)))) n++
    return { weekStart: toISODate(ws), label: ws.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), count: n }
  })
}

/** Semanas seguidas com pelo menos `min` treinos (a semana atual só conta se já atingiu). */
export function weeklyStreak(attendance: string[], today: Date, min = 3) {
  const weeks = weeklyCounts(attendance, today, 20)
  let streak = 0
  for (let i = weeks.length - 1; i >= 0; i--) {
    if (weeks[i].count >= min) streak++
    else if (i === weeks.length - 1) continue
    else break
  }
  return streak
}

export function computeChallenge(attendance: string[], today: Date, goalsReached: number) {
  const total = attendance.length
  const last30 = attendance.filter((d) => parseISODate(d) >= addDays(today, -30)).length
  const streak = weeklyStreak(attendance, today)
  const mk = (id: string, title: string, description: string, current: number, target: number): Badge => ({
    id,
    title,
    description,
    current: Math.min(current, target),
    target,
    progress: Math.min(1, current / target),
    unlocked: current >= target,
  })
  const badges: Badge[] = [
    mk('primeira-semana', 'Primeira semana', 'Concluir a primeira semana com 2 treinos.', total, 2),
    mk('dez-treinos', '10 treinos', 'Registrar dez treinos.', total, 10),
    mk('trinta-dias', '30 dias de constância', '12 treinos nos últimos 30 dias.', last30, 12),
    mk('meta-pessoal', 'Meta pessoal', 'Alcançar uma meta definida com o professor.', goalsReached, 1),
    mk('sequencia', 'Sequência de fogo', '4 semanas seguidas com 3 ou mais treinos.', streak, 4),
    mk('cinquenta', '50 treinos', 'Registrar cinquenta treinos.', total, 50),
  ]
  const xp = total * 10 + badges.filter((b) => b.unlocked).length * 50
  const idx = LEVELS.reduce((acc, l, i) => (xp >= l.min ? i : acc), 0)
  const level = LEVELS[idx]
  const next = LEVELS[idx + 1]
  return {
    xp,
    level,
    next,
    levelProgress: next ? (xp - level.min) / (next.min - level.min) : 1,
    badges,
    streak,
    last30,
    total,
  }
}
