import { describe, expect, it } from 'vitest'
import { defaultHours } from '../config/hours'
import { modalities } from '../config/demo/modalities'
import { plans } from '../config/demo/plans'
import { getOpenStatus, groupedSchedule } from './hours'
import { calcBmi } from './bmi'
import { recommend, whatsappSummary } from './promatch'
import { answer } from '../services/chat/ruleEngine'
import type { ChatContext } from '../services/chat/types'
import { maskPhone, normalize } from './format'
import { toCsv } from './csv'

const TZ = 'America/Fortaleza'
// Datas em UTC; João Pessoa = UTC−3
const at = (iso: string) => new Date(iso)

describe('horário de funcionamento', () => {
  it('segunda 10h: aberta, fecha às 22h', () => {
    const s = getOpenStatus(defaultHours, at('2026-12-07T13:00:00Z'), TZ) // seg 10h local
    expect(s.open).toBe(true)
    expect(s.detail).toBe('Fecha às 22h')
  })
  it('segunda 5h: fechada, abre hoje às 5h30', () => {
    const s = getOpenStatus(defaultHours, at('2026-12-07T08:00:00Z'), TZ)
    expect(s.open).toBe(false)
    expect(s.detail).toBe('Abre hoje às 5h30')
  })
  it('sábado 13h: intervalo, abre às 14h', () => {
    const s = getOpenStatus(defaultHours, at('2026-12-05T16:00:00Z'), TZ)
    expect(s.open).toBe(false)
    expect(s.detail).toBe('Abre hoje às 14h')
  })
  it('sexta 21h30: fecha em breve', () => {
    const s = getOpenStatus(defaultHours, at('2026-12-05T00:30:00Z'), TZ) // sex 21h30 local
    expect(s.open).toBe(true)
    expect(s.headline).toBe('Fecha em breve')
  })
  it('domingo 13h: abre amanhã às 5h30', () => {
    const s = getOpenStatus(defaultHours, at('2026-12-06T16:00:00Z'), TZ)
    expect(s.detail).toBe('Abre amanhã às 5h30')
  })
  it('feriado cadastrado fecha o dia', () => {
    const hours = { ...defaultHours, special: [{ date: '2026-12-25', label: 'Natal', ranges: [] }] }
    const s = getOpenStatus(hours, at('2026-12-25T13:00:00Z'), TZ)
    expect(s.open).toBe(false)
    expect(s.special).toBe('Natal')
  })
  it('agrupa segunda a sexta', () => {
    const rows = groupedSchedule(defaultHours)
    expect(rows[0]).toMatchObject({ label: 'Segunda a sexta', text: '5h30 às 22h' })
    expect(rows[1].text).toBe('8h às 12h e 14h às 17h')
    expect(rows[2]).toMatchObject({ label: 'Domingo', text: '8h às 12h' })
  })
})

describe('IMC', () => {
  it('calcula e classifica', () => {
    expect(calcBmi(175, 70)).toMatchObject({ value: 22.9, band: 'adequado' })
    expect(calcBmi(170, 95)?.band).toBe('obesidade')
  })
  it('rejeita valores fora da faixa', () => {
    expect(calcBmi(20, 70)).toBeNull()
    expect(calcBmi(175, 5)).toBeNull()
  })
})

describe('PRO MATCH', () => {
  it('coletivas à noite para condicionamento', () => {
    const r = recommend({ goal: 'condicionamento', experience: 'regular', days: '3-4', time: 'noite', style: 'coletivas' }, modalities, plans)
    expect(r.picks[0].modality.kind).toBe('coletiva')
    expect(r.plan?.id).toBe('pro')
  })
  it('iniciante na musculação recebe apoio profissional e plano Essencial', () => {
    const r = recommend({ goal: 'massa', experience: 'nunca', days: '3-4', time: 'manha', style: 'musculacao' }, modalities, plans)
    const slugs = r.picks.map((p) => p.modality.slug)
    expect(slugs).toContain('musculacao')
    expect(slugs.some((s) => s === 'acompanhamento' || s === 'avaliacao-fisica')).toBe(true)
    expect(r.plan?.id).toBe('essencial')
  })
  it('resumo para WhatsApp lista respostas', () => {
    const a = { goal: 'peso', experience: 'parado', days: '5+', time: 'flexivel', style: 'ambos' } as const
    const msg = whatsappSummary(a, recommend(a, modalities, plans))
    expect(msg).toContain('Objetivo: Perder peso')
    expect(msg).toContain('Plano sugerido: Fire Total')
  })
})

describe('FIRE ASSIST', () => {
  const ctx: ChatContext = { now: at('2026-12-07T13:00:00Z'), timeZone: TZ, hours: defaultHours, modalities, plans, priceMode: 'demo' }
  it('responde se abre no domingo (exemplo do briefing)', () => {
    const r = answer('A academia abre no domingo?', ctx, { misses: 0 })
    expect(r.text).toBe('Sim! No domingo, o horário divulgado é das 8h às 12h. Deseja conhecer nossas modalidades ou conversar com a recepção?')
  })
  it('acolhe iniciante (exemplo do briefing)', () => {
    const r = answer('Nunca treinei. Posso começar?', ctx, { misses: 0 })
    expect(r.intent).toBe('iniciante')
    expect(r.text).toMatch(/^Claro!/)
  })
  it('entende continuação de contexto', () => {
    const r = answer('e no sábado?', ctx, { misses: 0, lastIntent: 'horario' })
    expect(r.text).toContain('8h às 12h e 14h às 17h')
  })
  it('não inventa modalidade e encaminha', () => {
    const r = answer('vocês têm pilates?', ctx, { misses: 0 })
    expect(r.handoff).toBe(true)
    expect(r.text).toContain('Não tenho pilates')
  })
  it('não orienta sobre saúde', () => {
    expect(answer('qual suplemento devo tomar para emagrecer', ctx, { misses: 0 }).intent).toBe('saude')
  })
  it('sem resposta → atendimento humano', () => {
    const r = answer('qual a cor da parede?', ctx, { misses: 1 })
    expect(r.handoff).toBe(true)
    expect(r.actions?.[0].kind).toBe('whatsapp')
  })
})

describe('utilitários', () => {
  it('normaliza acentos', () => expect(normalize('Açaí, MÚSCULAÇÃO!')).toBe('acai musculacao'))
  it('máscara de telefone', () => expect(maskPhone('83988549332')).toBe('(83) 98854-9332'))
  it('CSV neutraliza fórmulas', () => {
    const csv = toCsv([{ nome: '=HYPERLINK("x")', obs: 'a;b' }])
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`)
  })
})
