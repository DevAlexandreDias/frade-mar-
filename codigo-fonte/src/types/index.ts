// Tipos de domínio compartilhados entre site, área do aluno, painel e serviços.
// Espelham os contratos previstos para a futura API (FastAPI + PostgreSQL).

export type Goal = 'massa' | 'condicionamento' | 'peso' | 'forca' | 'qualidade'
export type Intensity = 'leve' | 'moderada' | 'alta'
export type Period = 'manha' | 'tarde' | 'noite'
export type ModalityKind = 'individual' | 'coletiva' | 'servico'

/** Status de confirmação de um dado institucional junto à academia. */
export type ConfirmStatus = 'confirmado' | 'a-confirmar'

export interface ClassSlot {
  /** 0 = domingo … 6 = sábado */
  weekday: number
  start: string // 'HH:MM'
  end: string
}

export interface Modality {
  slug: string
  name: string
  kind: ModalityKind
  status: ConfirmStatus
  tagline: string
  description: string
  benefits: string[]
  goals: Partial<Record<Goal, 0 | 1 | 2 | 3>>
  intensity: Intensity
  periods: Period[]
  slots: ClassSlot[]
  /** Tom de destaque da identidade visual da modalidade */
  hue: string
  icon: 'dumbbell' | 'activity' | 'music' | 'swords' | 'clipboard' | 'users'
  /** Quando true, horários exibidos são demonstrativos */
  demoSchedule: boolean
  active: boolean
}

export type Billing = 'mensal' | 'trimestral' | 'semestral' | 'anual'

export interface Plan {
  id: string
  name: string
  summary: string
  includes: string[]
  /** Valor mensal equivalente por periodicidade, em centavos. null = "Consultar valor". */
  prices: Partial<Record<Billing, number | null>>
  featured?: boolean
  conditions: string[]
  modalitySlugs: string[]
  demo: boolean
  active: boolean
}

export type CrmStage = 'novo' | 'atendimento' | 'experimental' | 'proposta' | 'matriculado'
export type LeadSource = 'pro-match' | 'aula-experimental' | 'matricula' | 'chat' | 'calculadora' | 'contato' | 'demo'

export interface Lead {
  id: string
  createdAt: string // ISO
  source: LeadSource
  stage: CrmStage
  name: string
  phone?: string
  email?: string
  interest?: string
  summary: string
  /** Dados fictícios criados para a demonstração */
  demo?: boolean
}

export interface TimeRange {
  open: string // 'HH:MM'
  close: string
}

export interface SpecialDay {
  date: string // 'YYYY-MM-DD'
  label: string
  /** vazio = fechado */
  ranges: TimeRange[]
}

export interface WeeklyHours {
  /** índice 0 = domingo */
  days: TimeRange[][]
  special: SpecialDay[]
}

export interface Teacher {
  id: string
  name: string
  role: string
  modalities: string[]
  demo: boolean
}

export interface Exercise {
  id: string
  name: string
  muscles: MuscleGroup[]
  sets: number
  reps: string
  load?: number
  rest?: string
  notes?: string
}

export interface WorkoutDay {
  id: string
  label: string
  focus: string
  exercises: Exercise[]
}

export type MuscleGroup =
  | 'peito'
  | 'ombros'
  | 'biceps'
  | 'triceps'
  | 'antebraco'
  | 'abdomen'
  | 'obliquos'
  | 'costas'
  | 'trapezio'
  | 'lombar'
  | 'gluteos'
  | 'quadriceps'
  | 'posteriores'
  | 'panturrilhas'

export interface SetLog {
  id: string
  date: string // YYYY-MM-DD
  exerciseId: string
  load: number
  reps: number
}
