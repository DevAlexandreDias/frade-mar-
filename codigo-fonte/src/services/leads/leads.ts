import type { CrmStage, Lead, LeadSource } from '../../types'
import { readJSON, usePersistentState, writeJSON } from '../../lib/storage'
import { uid } from '../../lib/format'

/**
 * Repositório de leads/contatos comerciais.
 * DEMO: localStorage do próprio navegador (cada visitante vê só os próprios envios + leads fictícios).
 * PRODUÇÃO: POST /api/leads (FastAPI) com validação Pydantic, rate limit e Turnstile;
 * leitura apenas por usuários autenticados com papel "recepcao" ou "admin".
 */
export interface LeadRepository {
  list(): Lead[]
  create(input: Omit<Lead, 'id' | 'createdAt' | 'stage'> & { stage?: CrmStage }): Lead
  update(id: string, patch: Partial<Pick<Lead, 'stage' | 'summary' | 'interest'>>): void
  remove(id: string): void
}

const KEY = 'leads'

export const crmStages: { id: CrmStage; label: string }[] = [
  { id: 'novo', label: 'Novo contato' },
  { id: 'atendimento', label: 'Em atendimento' },
  { id: 'experimental', label: 'Aula experimental' },
  { id: 'proposta', label: 'Proposta enviada' },
  { id: 'matriculado', label: 'Matriculado' },
]

export const sourceLabels: Record<LeadSource, string> = {
  'pro-match': 'PRO MATCH',
  'aula-experimental': 'Aula experimental',
  matricula: 'Matrícula online',
  chat: 'FIRE ASSIST',
  calculadora: 'Calculadora',
  contato: 'Contato',
  demo: 'Fictício',
}

function seed(): Lead[] {
  const now = Date.now()
  const h = 3600_000
  const mk = (i: number, name: string, source: LeadSource, stage: CrmStage, interest: string, summary: string): Lead => ({
    id: `demo_${i}`,
    createdAt: new Date(now - i * 19 * h).toISOString(),
    source,
    stage,
    name,
    phone: '(83) 90000-00' + String(10 + i),
    interest,
    summary,
    demo: true,
  })
  return [
    mk(1, 'Mariana Alves', 'pro-match', 'novo', 'Funcional', 'Objetivo: condicionamento · noite'),
    mk(2, 'Pedro Henrique', 'aula-experimental', 'experimental', 'Muay Thai', 'Aula experimental agendada'),
    mk(3, 'Juliana Melo', 'chat', 'atendimento', 'Planos', 'Perguntou sobre plano anual'),
    mk(4, 'Rafael Torres', 'matricula', 'proposta', 'Plano Pro', 'Matrícula iniciada · aguardando pagamento'),
    mk(5, 'Beatriz Lins', 'pro-match', 'atendimento', 'Musculação', 'Objetivo: ganhar massa · manhã'),
    mk(6, 'Thiago Rocha', 'aula-experimental', 'matriculado', 'Funcional', 'Matriculado após aula experimental'),
    mk(7, 'Camila Freitas', 'contato', 'novo', 'Dança', 'Quer saber os horários de dança'),
    mk(8, 'Gustavo Lima', 'matricula', 'matriculado', 'Fire Total', 'Matrícula concluída'),
    mk(9, 'Larissa Duarte', 'pro-match', 'proposta', 'Plano Pro', 'Objetivo: perder peso · noite'),
    mk(10, 'André Souza', 'chat', 'experimental', 'Musculação', 'Iniciante, pediu orientação'),
  ]
}

function all(): Lead[] {
  return readJSON<Lead[] | null>(KEY, null) ?? seed()
}

export const leadRepository: LeadRepository = {
  list: all,
  create(input) {
    const lead: Lead = { id: uid('lead'), createdAt: new Date().toISOString(), stage: input.stage ?? 'novo', ...input }
    writeJSON(KEY, [lead, ...all()])
    return lead
  },
  update(id, patch) {
    writeJSON(
      KEY,
      all().map((l) => (l.id === id ? { ...l, ...patch } : l)),
    )
  },
  remove(id) {
    writeJSON(
      KEY,
      all().filter((l) => l.id !== id),
    )
  },
}

/** Hook reativo para o painel. */
export function useLeads() {
  const [leads] = usePersistentState<Lead[]>(KEY, seed)
  return leads
}
