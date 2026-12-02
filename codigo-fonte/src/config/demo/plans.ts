import type { Billing, Plan } from '../../types'

/**
 * PLANOS — VALORES DEMONSTRATIVOS
 * Nenhum valor abaixo é a tabela real da ProFire. Use `null` para exibir "Consultar valor".
 * Preços em centavos, valor mensal equivalente em cada periodicidade.
 */
export const billingOptions: { id: Billing; label: string; months: number }[] = [
  { id: 'mensal', label: 'Mensal', months: 1 },
  { id: 'trimestral', label: 'Trimestral', months: 3 },
  { id: 'semestral', label: 'Semestral', months: 6 },
  { id: 'anual', label: 'Anual', months: 12 },
]

export const plans: Plan[] = [
  {
    id: 'essencial',
    name: 'Essencial',
    summary: 'Para quem quer a musculação como base da rotina.',
    includes: ['Musculação no horário de funcionamento', 'Ficha de treino na área do aluno', 'Acesso ao ProFire Hub'],
    prices: { mensal: 11990, trimestral: 10990, semestral: 9990, anual: 8990 },
    conditions: ['Valores demonstrativos', 'Condições de contratação a definir com a ProFire'],
    modalitySlugs: ['musculacao'],
    demo: true,
    active: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    summary: 'Musculação e uma modalidade coletiva para variar o estímulo.',
    includes: ['Tudo do Essencial', '1 modalidade coletiva à escolha', 'Agendamento de aulas pelo app'],
    prices: { mensal: 15990, trimestral: 14990, semestral: 13990, anual: 12990 },
    featured: true,
    conditions: ['Valores demonstrativos', 'Condições de contratação a definir com a ProFire'],
    modalitySlugs: ['musculacao', 'funcional', 'danca', 'muay-thai'],
    demo: true,
    active: true,
  },
  {
    id: 'fire-total',
    name: 'Fire Total',
    summary: 'Acesso completo para quem treina quase todos os dias.',
    includes: ['Todas as modalidades', 'Avaliação física periódica', 'FIRE CHALLENGE e relatórios de evolução'],
    prices: { mensal: 19990, trimestral: 18490, semestral: 16990, anual: 15490 },
    conditions: ['Valores demonstrativos', 'Condições de contratação a definir com a ProFire'],
    modalitySlugs: ['musculacao', 'funcional', 'danca', 'muay-thai', 'avaliacao-fisica', 'acompanhamento'],
    demo: true,
    active: true,
  },
]
