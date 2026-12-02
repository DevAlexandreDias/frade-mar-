import { normalize } from '../../lib/format'
import { describeRanges, getOpenStatus, groupedSchedule, rangesFor, zonedParts } from '../../lib/hours'
import { weekdayNames } from '../../config/hours'
import { academy } from '../../config/academy'
import type { BotReply, ChatAction, ChatContext, ChatEngine, ChatMemory } from './types'

/**
 * FIRE ASSIST — motor por regras.
 * 1. normaliza a mensagem (minúsculas, sem acentos/pontuação);
 * 2. pontua intenções por palavras-chave e expressões;
 * 3. usa o contexto (última intenção) para perguntas de continuação ("e no sábado?");
 * 4. responde SOMENTE com dados das configurações; o que não estiver cadastrado vai para a recepção.
 */

type IntentId =
  | 'saudacao'
  | 'horario'
  | 'localizacao'
  | 'modalidades'
  | 'planos'
  | 'matricula'
  | 'experimental'
  | 'iniciante'
  | 'contato'
  | 'avaliacao'
  | 'saude'
  | 'aluno'
  | 'calculadora'
  | 'identidade'
  | 'agradecimento'

const INTENTS: Record<IntentId, string[]> = {
  saudacao: ['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'e ai', 'opa', 'hey', 'salve'],
  horario: ['horario', 'horarios', 'abre', 'abrem', 'aberta', 'aberto', 'fecha', 'fecham', 'fechada', 'funciona', 'funcionamento', 'que horas', 'hora', 'expediente', 'feriado'],
  localizacao: ['onde', 'endereco', 'localizacao', 'localiza', 'fica', 'chegar', 'mapa', 'bairro', 'rua', 'como chego', 'estacionamento'],
  modalidades: ['modalidade', 'modalidades', 'aula', 'aulas', 'musculacao', 'funcional', 'danca', 'muay', 'thai', 'luta', 'atividades', 'treino coletivo', 'oferece', 'oferecem', 'tem o que'],
  planos: ['plano', 'planos', 'preco', 'precos', 'valor', 'valores', 'mensalidade', 'quanto custa', 'custa', 'quanto e', 'pagamento', 'pagar', 'pix', 'cartao', 'desconto', 'promocao'],
  matricula: ['matricula', 'matricular', 'inscricao', 'inscrever', 'cadastro', 'assinar', 'fechar plano', 'quero entrar', 'entrar na academia'],
  experimental: ['experimental', 'experimentar', 'aula teste', 'testar', 'conhecer a academia', 'visitar', 'visita', 'agendar', 'agendamento', 'gratis', 'gratuita'],
  iniciante: ['nunca treinei', 'iniciante', 'comecar', 'começar do zero', 'do zero', 'sedentario', 'sedentaria', 'primeira vez', 'posso comecar', 'nunca fiz', 'sem experiencia', 'fora de forma'],
  contato: ['whatsapp', 'zap', 'telefone', 'contato', 'falar', 'atendente', 'humano', 'pessoa', 'recepcao', 'ligar', 'instagram'],
  avaliacao: ['avaliacao', 'avaliacao fisica', 'bioimpedancia', 'medidas', 'personal', 'acompanhamento', 'professor', 'professores', 'instrutor'],
  saude: ['dor', 'dores', 'lesao', 'lesionado', 'machucado', 'machuquei', 'remedio', 'medicamento', 'dieta', 'suplemento', 'whey', 'creatina', 'anabolizante', 'gravida', 'gestante', 'pressao alta', 'diabetes', 'cirurgia', 'hernia', 'joelho', 'coluna'],
  aluno: ['area do aluno', 'app', 'aplicativo', 'minha ficha', 'ficha', 'hub', 'login', 'senha'],
  calculadora: ['imc', 'calculadora', 'calcular'],
  identidade: ['quem e voce', 'voce e um robo', 'robo', 'bot', 'inteligencia artificial', 'voce e humano'],
  agradecimento: ['obrigado', 'obrigada', 'valeu', 'agradeco', 'show', 'top', 'perfeito', 'beleza'],
}

const UNKNOWN_ACTIVITIES = ['pilates', 'natacao', 'hidroginastica', 'hidro', 'crossfit', 'yoga', 'spinning', 'bike', 'boxe', 'jiu', 'jiu jitsu', 'zumba', 'piscina', 'sauna', 'karate', 'judo', 'capoeira']

const DAY_WORDS: [string, number][] = [
  ['domingo', 0],
  ['segunda', 1],
  ['terca', 2],
  ['quarta', 3],
  ['quinta', 4],
  ['sexta', 5],
  ['sabado', 6],
]

const MOD_WORDS: Record<string, string[]> = {
  musculacao: ['musculacao', 'maromba', 'pesos', 'hipertrofia'],
  funcional: ['funcional'],
  danca: ['danca', 'dancar', 'ritmos'],
  'muay-thai': ['muay', 'thai', 'muaythai'],
  'avaliacao-fisica': ['avaliacao fisica', 'avaliacao'],
  acompanhamento: ['acompanhamento', 'personal'],
}

const has = (text: string, phrase: string) => ` ${text} `.includes(` ${phrase} `)

function scoreIntents(text: string) {
  const scores = new Map<IntentId, number>()
  for (const [id, words] of Object.entries(INTENTS) as [IntentId, string[]][]) {
    let s = 0
    for (const w of words) if (has(text, normalize(w))) s += w.includes(' ') ? 3 : 2
    if (s) scores.set(id, s)
  }
  return [...scores.entries()].sort((a, b) => b[1] - a[1])
}

const WA: ChatAction = { kind: 'whatsapp', label: 'Falar com a recepção' }

function detectDay(text: string, ctx: ChatContext): { weekday: number; iso?: string; label: string } | null {
  const today = zonedParts(ctx.now, ctx.timeZone)
  if (has(text, 'hoje')) return { weekday: today.weekday, iso: today.isoDate, label: 'hoje' }
  if (has(text, 'amanha')) {
    const [y, m, d] = today.isoDate.split('-').map(Number)
    const iso = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10)
    return { weekday: (today.weekday + 1) % 7, iso, label: 'amanhã' }
  }
  for (const [w, n] of DAY_WORDS) if (has(text, w)) return { weekday: n, label: n === 0 || n === 6 ? `no ${weekdayNames[n]}` : `na ${weekdayNames[n]}` }
  if (has(text, 'fim de semana') || has(text, 'final de semana')) return { weekday: 6, label: 'no fim de semana' }
  return null
}

function hoursReply(text: string, ctx: ChatContext): BotReply {
  const status = getOpenStatus(ctx.hours, ctx.now, ctx.timeZone)
  const asksNow = has(text, 'agora') || has(text, 'aberta') || has(text, 'aberto')
  const day = detectDay(text, ctx)
  const asksYesNo = /\b(abre|abrem|funciona|funcionam|aberta|aberto)\b/.test(text)

  if (has(text, 'feriado')) {
    const upcoming = ctx.hours.special
    return {
      intent: 'horario',
      text: upcoming.length
        ? `Horários especiais cadastrados:\n${upcoming.map((s) => `• ${s.label} (${s.date.split('-').reverse().join('/')}): ${describeRanges(s.ranges)}`).join('\n')}`
        : 'Ainda não há horário especial cadastrado para feriados. Para confirmar um feriado específico, fale com a recepção.',
      actions: [WA],
    }
  }

  if (day && !(day.label === 'hoje' && asksNow)) {
    if (day.label === 'no fim de semana') {
      return {
        intent: 'horario',
        text: `Sim! No sábado, o horário divulgado é das ${describeRanges(ctx.hours.days[6])}. No domingo, das ${describeRanges(ctx.hours.days[0])}.`,
        actions: [{ kind: 'section', label: 'Ver modalidades', id: 'modalidades' }, WA],
      }
    }
    const { ranges, special } = day.iso ? rangesFor(ctx.hours, day.iso, day.weekday) : { ranges: ctx.hours.days[day.weekday], special: undefined }
    const when = day.label
    if (!ranges.length) {
      return {
        intent: 'horario',
        text: `${asksYesNo ? 'Não. ' : ''}${capitalize(when)} a academia não abre${special ? ` (${special})` : ''}, segundo os horários cadastrados.`,
        actions: [{ kind: 'section', label: 'Ver todos os horários', id: 'horarios' }, WA],
      }
    }
    return {
      intent: 'horario',
      text: `${asksYesNo ? 'Sim! ' : ''}${capitalize(when)}, o horário divulgado é das ${describeRanges(ranges)}${special ? ` (${special})` : ''}. Deseja conhecer nossas modalidades ou conversar com a recepção?`,
      actions: [{ kind: 'section', label: 'Ver modalidades', id: 'modalidades' }, WA],
    }
  }

  if (asksNow) {
    return {
      intent: 'horario',
      text: `${status.open ? 'Sim, estamos abertos agora!' : 'No momento a academia está fechada.'} ${status.detail}.`,
      actions: [{ kind: 'section', label: 'Ver horários', id: 'horarios' }],
    }
  }

  const rows = groupedSchedule(ctx.hours)
    .map((r) => `• ${r.label}: ${r.text}`)
    .join('\n')
  return {
    intent: 'horario',
    text: `Os horários divulgados são:\n${rows}\n\nAgora: ${status.headline.toLowerCase()} — ${status.detail.toLowerCase()}.`,
    actions: [{ kind: 'section', label: 'Ver no site', id: 'horarios' }],
  }
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function modalitiesReply(text: string, ctx: ChatContext): BotReply {
  const active = ctx.modalities.filter((m) => m.active)
  const unknown = UNKNOWN_ACTIVITIES.find((u) => has(text, u))
  const found = active.find((m) => (MOD_WORDS[m.slug] ?? []).some((w) => has(text, w)))
  if (found) {
    const slots = found.slots.length
      ? ` Os horários de turma exibidos no site${found.demoSchedule ? ' são demonstrativos e' : ''} podem ser consultados na página da modalidade.`
      : ''
    return {
      intent: 'modalidades',
      text: `${found.name}: ${found.tagline} ${found.description}${slots}`,
      actions: [{ kind: 'route', label: `Ver ${found.name}`, to: `/modalidades/${found.slug}` }, { kind: 'section', label: 'Agendar aula experimental', id: 'aula-experimental' }],
    }
  }
  if (unknown) {
    return {
      intent: 'modalidades',
      handoff: true,
      text: `Não tenho ${unknown} entre as modalidades cadastradas no site. As cadastradas são: ${active.map((m) => m.name).join(', ')}. Para confirmar novidades, fale com a recepção.`,
      actions: [WA, { kind: 'section', label: 'Ver modalidades', id: 'modalidades' }],
    }
  }
  return {
    intent: 'modalidades',
    text: `As modalidades cadastradas no site são: ${active.map((m) => m.name).join(', ')}. Quer ajuda para escolher? O PRO MATCH sugere as opções que combinam com você em menos de um minuto.`,
    actions: [{ kind: 'section', label: 'Fazer o PRO MATCH', id: 'pro-match' }, { kind: 'section', label: 'Ver modalidades', id: 'modalidades' }],
  }
}

function plansReply(ctx: ChatContext): BotReply {
  const active = ctx.plans.filter((p) => p.active)
  const priceNote =
    ctx.priceMode === 'consult'
      ? 'Os valores são informados pela recepção.'
      : 'Os valores exibidos no site são demonstrativos — a tabela oficial é confirmada pela recepção.'
  return {
    intent: 'planos',
    text: `Temos ${active.length} planos cadastrados: ${active.map((p) => `${p.name} (${p.summary.replace(/\.$/, '').toLowerCase()})`).join('; ')}. ${priceNote}`,
    actions: [{ kind: 'section', label: 'Comparar planos', id: 'planos' }, { kind: 'whatsapp', label: 'Consultar valores', message: 'Olá! Gostaria de consultar os valores dos planos da ProFire.' }],
  }
}

const replies: Record<Exclude<IntentId, 'horario' | 'modalidades' | 'planos'>, (ctx: ChatContext) => BotReply> = {
  saudacao: () => ({
    intent: 'saudacao',
    text: 'Oi! Eu sou o FIRE ASSIST, assistente virtual da ProFire. Posso ajudar com horários, modalidades, planos, matrícula e aula experimental. Por onde começamos?',
    actions: [
      { kind: 'reply', label: 'Horários', text: 'Quais são os horários?' },
      { kind: 'reply', label: 'Modalidades', text: 'Quais modalidades vocês têm?' },
      { kind: 'reply', label: 'Aula experimental', text: 'Quero agendar uma aula experimental' },
    ],
  }),
  localizacao: () => ({
    intent: 'localizacao',
    text: academy.address
      ? `A ProFire fica em ${academy.address}, ${academy.neighborhood}, ${academy.city} — ${academy.state}.`
      : `A ProFire fica nos ${academy.neighborhood}, em ${academy.city} (${academy.state}). O endereço completo ainda está sendo confirmado para o site — a recepção envia a localização exata pelo WhatsApp.`,
    actions: [{ kind: 'section', label: 'Ver localização', id: 'horarios' }, { kind: 'whatsapp', label: 'Pedir localização', message: 'Olá! Pode me enviar a localização da ProFire?' }],
  }),
  matricula: () => ({
    intent: 'matricula',
    text: 'Você pode iniciar a matrícula pelo site em poucas etapas: escolha do plano, seus dados, revisão e pagamento. Nesta demonstração, nenhuma cobrança é feita.',
    actions: [{ kind: 'route', label: 'Iniciar matrícula', to: '/matricula' }, { kind: 'section', label: 'Ver planos', id: 'planos' }, WA],
  }),
  experimental: () => ({
    intent: 'experimental',
    text: 'É só escolher a modalidade, o dia e o horário. O pedido fica registrado e a recepção confirma a disponibilidade com você.',
    actions: [{ kind: 'section', label: 'Agendar aula experimental', id: 'aula-experimental' }, WA],
  }),
  iniciante: () => ({
    intent: 'iniciante',
    text: 'Claro! Posso apresentar as opções disponíveis e ajudar você a solicitar uma orientação com a equipe da ProFire.',
    actions: [
      { kind: 'section', label: 'Ver opções para mim', id: 'pro-match' },
      { kind: 'section', label: 'Agendar aula experimental', id: 'aula-experimental' },
      { kind: 'whatsapp', label: 'Pedir orientação', message: 'Olá! Nunca treinei e gostaria de uma orientação para começar na ProFire.' },
    ],
  }),
  contato: () => ({
    intent: 'contato',
    handoff: true,
    text: `Você fala com a recepção pelo WhatsApp ${academy.whatsapp.display} ou pelo Instagram ${academy.instagram.handle}.`,
    actions: [WA, { kind: 'link', label: 'Abrir Instagram', href: academy.instagram.url }],
  }),
  avaliacao: () => ({
    intent: 'avaliacao',
    text: 'A avaliação física e o acompanhamento profissional estão entre os serviços cadastrados no site. Os detalhes de agenda e equipe são confirmados pela recepção.',
    actions: [{ kind: 'route', label: 'Ver avaliação física', to: '/modalidades/avaliacao-fisica' }, WA],
  }),
  saude: () => ({
    intent: 'saude',
    handoff: true,
    text: 'Sobre dor, lesão, dieta, medicamentos ou suplementos, não consigo orientar — procure um médico ou nutricionista. Na ProFire, a avaliação física ajuda a equipe a adaptar o treino ao seu momento.',
    actions: [{ kind: 'route', label: 'Ver avaliação física', to: '/modalidades/avaliacao-fisica' }, WA],
  }),
  aluno: () => ({
    intent: 'aluno',
    text: 'Alunos acompanham ficha, cargas, frequência e conquistas no ProFire Hub. Nesta demonstração, ele abre com dados fictícios.',
    actions: [{ kind: 'route', label: 'Abrir ProFire Hub', to: '/hub' }],
  }),
  calculadora: () => ({
    intent: 'calculadora',
    text: 'A calculadora do site mostra seu IMC com as limitações explicadas e ajuda a definir uma meta de frequência. Para uma análise completa, o ideal é a avaliação com um profissional.',
    actions: [{ kind: 'section', label: 'Abrir calculadora', id: 'calculadora' }],
  }),
  identidade: () => ({
    intent: 'identidade',
    text: 'Sou um assistente virtual automático da ProFire — não sou uma pessoa. Respondo com as informações cadastradas no site e, quando não sei, encaminho você para a recepção.',
    actions: [WA],
  }),
  agradecimento: () => ({
    intent: 'agradecimento',
    text: 'Por nada! Se quiser, é só chamar. Bons treinos! 🔥',
  }),
}

export function answer(input: string, ctx: ChatContext, memory: ChatMemory): BotReply {
  const text = normalize(input).slice(0, 400)
  if (!text) return replies.saudacao(ctx)

  const ranked = scoreIntents(text)
  let intent = ranked[0]?.[0]

  // prioridades: saúde sempre vence; continuação contextual ("e no sábado?")
  if (ranked.some(([id]) => id === 'saude')) intent = 'saude'
  else if (!intent || intent === 'saudacao') {
    if (detectDay(text, ctx) && memory.lastIntent === 'horario') intent = 'horario'
    else if (UNKNOWN_ACTIVITIES.some((u) => has(text, u))) intent = 'modalidades'
  }
  // "posso começar?" junto com "matrícula" → iniciante tem preferência sobre matrícula
  if (intent === 'matricula' && ranked.some(([id]) => id === 'iniciante') && has(text, 'nunca')) intent = 'iniciante'
  // "abre no domingo" pontua horário; dia da semana reforça
  if (intent !== 'saude' && detectDay(text, ctx) && ranked.some(([id]) => id === 'horario')) intent = 'horario'

  if (!intent) {
    const misses = memory.misses + 1
    return {
      intent: 'fallback',
      handoff: true,
      text:
        misses >= 2
          ? 'Ainda não tenho essa informação cadastrada. A recepção consegue responder melhor — quer conversar com eles pelo WhatsApp?'
          : 'Não encontrei essa informação nas respostas cadastradas. Posso ajudar com horários, modalidades, planos, matrícula ou aula experimental — ou chamar a recepção para você.',
      actions: [
        WA,
        { kind: 'reply', label: 'Horários', text: 'Quais são os horários?' },
        { kind: 'reply', label: 'Planos', text: 'Quais são os planos?' },
      ],
    }
  }

  if (intent === 'horario') return hoursReply(text, ctx)
  if (intent === 'modalidades') return modalitiesReply(text, ctx)
  if (intent === 'planos') return plansReply(ctx)
  return replies[intent](ctx)
}

export const ruleEngine: ChatEngine = {
  id: 'rules-v1',
  async reply(input, ctx, memory) {
    // pequena latência simulada para a resposta não "piscar"
    await new Promise((r) => setTimeout(r, 350 + Math.random() * 300))
    return answer(input, ctx, memory)
  },
}

