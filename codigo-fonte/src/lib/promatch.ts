import type { Goal, Modality, Period, Plan } from '../types'
import { goalLabels, periodLabels } from '../config/demo/modalities'

/**
 * PRO MATCH — motor de recomendação por regras (sem IA).
 * Cada resposta soma pontos às modalidades; as regras são explícitas e auditáveis.
 * Não prescreve treino nem promete resultado: apenas aproxima o visitante das opções.
 */
export type Experience = 'nunca' | 'parado' | 'regular'
export type DaysPerWeek = '1-2' | '3-4' | '5+'
export type TimePref = Period | 'flexivel'
export type Style = 'musculacao' | 'coletivas' | 'ambos'

export interface MatchAnswers {
  goal: Goal
  experience: Experience
  days: DaysPerWeek
  time: TimePref
  style: Style
}

export interface Question<K extends keyof MatchAnswers = keyof MatchAnswers> {
  key: K
  title: string
  hint?: string
  options: { value: MatchAnswers[K]; label: string; detail?: string }[]
}

export const questions: Question[] = [
  {
    key: 'goal',
    title: 'Qual é seu principal objetivo?',
    options: (Object.keys(goalLabels) as Goal[]).map((g) => ({ value: g, label: goalLabels[g] })),
  },
  {
    key: 'experience',
    title: 'Você já pratica exercícios?',
    options: [
      { value: 'nunca', label: 'Nunca treinei', detail: 'Vou começar do zero' },
      { value: 'parado', label: 'Já treinei, mas parei', detail: 'Quero retomar' },
      { value: 'regular', label: 'Treino atualmente', detail: 'Quero evoluir' },
    ],
  },
  {
    key: 'days',
    title: 'Quantos dias por semana pretende treinar?',
    options: [
      { value: '1-2', label: '1 a 2 dias' },
      { value: '3-4', label: '3 a 4 dias' },
      { value: '5+', label: '5 dias ou mais' },
    ],
  },
  {
    key: 'time',
    title: 'Qual horário você prefere?',
    options: [
      { value: 'manha', label: 'Manhã' },
      { value: 'tarde', label: 'Tarde' },
      { value: 'noite', label: 'Noite' },
      { value: 'flexivel', label: 'Tanto faz' },
    ],
  },
  {
    key: 'style',
    title: 'Prefere musculação ou atividades coletivas?',
    options: [
      { value: 'musculacao', label: 'Musculação' },
      { value: 'coletivas', label: 'Atividades coletivas' },
      { value: 'ambos', label: 'Um pouco de cada' },
    ],
  },
] as Question[]

export interface ScoredModality {
  modality: Modality
  score: number
  reasons: string[]
}

export interface MatchResult {
  picks: ScoredModality[]
  plan: Plan | null
  planReason: string
}

export function recommend(answers: MatchAnswers, modalities: Modality[], plans: Plan[]): MatchResult {
  const scored: ScoredModality[] = modalities
    .filter((m) => m.active)
    .map((m) => {
      let score = 0
      const reasons: string[] = []
      const goalWeight = m.goals[answers.goal] ?? 0
      score += goalWeight * 3
      if (goalWeight >= 2) reasons.push(`Combina com o objetivo: ${goalLabels[answers.goal].toLowerCase()}`)

      if (answers.style === 'musculacao') {
        if (m.slug === 'musculacao') {
          score += 4
          reasons.push('É a sua preferência de treino')
        } else if (m.kind === 'coletiva') score -= 3
      } else if (answers.style === 'coletivas') {
        if (m.kind === 'coletiva') {
          score += 4
          reasons.push('Aula em turma, como você prefere')
        } else if (m.slug === 'musculacao') score -= 1
      } else if (m.kind !== 'servico') {
        score += 2
      }

      if (answers.time !== 'flexivel') {
        if (m.periods.includes(answers.time)) {
          score += 2
          if (m.kind === 'coletiva') reasons.push(`Tem turmas no período da ${periodLabels[answers.time].toLowerCase()}`)
        } else score -= 4
      }

      if (answers.experience === 'nunca') {
        if (m.kind === 'servico') {
          score += 4
          reasons.push('Ajuda quem está começando a ter segurança')
        }
        if (m.intensity === 'alta') score -= 1
      } else if (answers.experience === 'parado' && m.slug === 'avaliacao-fisica') {
        score += 3
        reasons.push('Bom para retomar com uma linha de base atual')
      }

      if (answers.days === '1-2' && m.intensity === 'alta') score -= 1
      return { modality: m, score, reasons }
    })
    .sort((a, b) => b.score - a.score)

  const picks = scored.filter((s) => s.score > 0).slice(0, 3)

  // Plano: regra simples e transparente
  const wantsGroup = answers.style !== 'musculacao'
  const activePlans = plans.filter((p) => p.active)
  let planId = 'essencial'
  let planReason = 'Musculação como base, no ritmo que você escolheu.'
  if (wantsGroup && answers.days === '5+') {
    planId = 'fire-total'
    planReason = 'Você quer treinar quase todos os dias e variar entre modalidades.'
  } else if (wantsGroup) {
    planId = 'pro'
    planReason = 'Combina musculação com uma atividade coletiva.'
  } else if (answers.days === '5+' && answers.experience !== 'nunca') {
    planId = 'fire-total'
    planReason = 'Frequência alta e avaliação periódica para acompanhar a evolução.'
  }
  const plan = activePlans.find((p) => p.id === planId) ?? activePlans[0] ?? null

  return { picks, plan, planReason }
}

export function answersSummary(a: MatchAnswers) {
  const label = <K extends keyof MatchAnswers>(k: K) =>
    questions.find((q) => q.key === k)?.options.find((o) => o.value === a[k])?.label ?? String(a[k])
  return [
    `Objetivo: ${label('goal')}`,
    `Experiência: ${label('experience')}`,
    `Dias por semana: ${label('days')}`,
    `Horário: ${label('time')}`,
    `Preferência: ${label('style')}`,
  ]
}

export function whatsappSummary(a: MatchAnswers, r: MatchResult) {
  return [
    'Olá, ProFire! Fiz o PRO MATCH no site e gostaria de mais informações.',
    '',
    ...answersSummary(a),
    r.picks.length ? `Sugestões: ${r.picks.map((p) => p.modality.name).join(', ')}` : '',
    r.plan ? `Plano sugerido: ${r.plan.name}` : '',
  ]
    .filter((l, i, arr) => l !== '' || arr[i - 1] !== '')
    .join('\n')
}
