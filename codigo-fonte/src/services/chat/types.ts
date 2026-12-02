import type { Modality, Plan, WeeklyHours } from '../../types'

export type ChatAction =
  | { kind: 'route'; label: string; to: string }
  | { kind: 'section'; label: string; id: string }
  | { kind: 'whatsapp'; label: string; message?: string }
  | { kind: 'reply'; label: string; text: string }
  | { kind: 'link'; label: string; href: string }

export interface BotReply {
  intent: string
  text: string
  actions?: ChatAction[]
  /** true quando o assistente encaminha para atendimento humano */
  handoff?: boolean
}

export interface ChatContext {
  now: Date
  timeZone: string
  hours: WeeklyHours
  modalities: Modality[]
  plans: Plan[]
  priceMode: 'demo' | 'consult'
}

export interface ChatMemory {
  lastIntent?: string
  misses: number
}

/** Contrato comum: motor por regras hoje; LLM (via backend) amanhã, sem mudar a interface. */
export interface ChatEngine {
  readonly id: string
  reply(input: string, ctx: ChatContext, memory: ChatMemory): Promise<BotReply>
}
