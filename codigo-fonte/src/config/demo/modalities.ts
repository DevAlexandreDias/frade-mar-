import type { Modality } from '../../types'

/**
 * MODALIDADES — LISTA SUJEITA À CONFIRMAÇÃO DA PROFIRE
 * Categorias do briefing. Descrições são genéricas sobre cada prática (não afirmam
 * estrutura, equipe ou resultados da academia). Horários de aulas são DEMONSTRATIVOS.
 */
export const modalities: Modality[] = [
  {
    slug: 'musculacao',
    name: 'Musculação',
    kind: 'individual',
    status: 'a-confirmar',
    tagline: 'Força construída série a série.',
    description:
      'Treino resistido com progressão de cargas, montado a partir do seu objetivo e do seu momento. A base para quem quer ganhar força, definir o corpo ou simplesmente se sentir mais disposto.',
    benefits: ['Ganho de força e de massa muscular', 'Mais resistência para o dia a dia', 'Progressão que você consegue medir'],
    goals: { massa: 3, forca: 3, peso: 2, condicionamento: 1, qualidade: 2 },
    intensity: 'moderada',
    periods: ['manha', 'tarde', 'noite'],
    slots: [],
    hue: '#e52222',
    icon: 'dumbbell',
    demoSchedule: false,
    active: true,
  },
  {
    slug: 'funcional',
    name: 'Treinamento funcional',
    kind: 'coletiva',
    status: 'a-confirmar',
    tagline: 'Movimento completo, ritmo de equipe.',
    description:
      'Circuitos com padrões de movimento do dia a dia — empurrar, puxar, agachar, girar — que trabalham força, coordenação e fôlego ao mesmo tempo, em turma.',
    benefits: ['Condicionamento cardiorrespiratório', 'Coordenação e mobilidade', 'Treino dinâmico em grupo'],
    goals: { condicionamento: 3, peso: 3, forca: 2, qualidade: 3, massa: 1 },
    intensity: 'alta',
    periods: ['manha', 'noite'],
    slots: [
      { weekday: 1, start: '06:30', end: '07:20' },
      { weekday: 3, start: '06:30', end: '07:20' },
      { weekday: 5, start: '06:30', end: '07:20' },
      { weekday: 2, start: '18:00', end: '18:50' },
      { weekday: 4, start: '18:00', end: '18:50' },
      { weekday: 1, start: '19:00', end: '19:50' },
      { weekday: 3, start: '19:00', end: '19:50' },
    ],
    hue: '#ff591f',
    icon: 'activity',
    demoSchedule: true,
    active: true,
  },
  {
    slug: 'danca',
    name: 'Dança',
    kind: 'coletiva',
    status: 'a-confirmar',
    tagline: 'Energia que vira música.',
    description:
      'Aulas coreografadas para gastar energia sem perceber o tempo passar. Ritmo, expressão e condicionamento em uma prática leve no humor e intensa no suor.',
    benefits: ['Gasto energético com diversão', 'Ritmo e coordenação motora', 'Convivência e motivação em turma'],
    goals: { condicionamento: 2, peso: 3, qualidade: 3 },
    intensity: 'moderada',
    periods: ['manha', 'noite'],
    slots: [
      { weekday: 2, start: '19:30', end: '20:20' },
      { weekday: 4, start: '19:30', end: '20:20' },
      { weekday: 6, start: '09:00', end: '09:50' },
    ],
    hue: '#ff8a3d',
    icon: 'music',
    demoSchedule: true,
    active: true,
  },
  {
    slug: 'muay-thai',
    name: 'Muay Thai',
    kind: 'coletiva',
    status: 'a-confirmar',
    tagline: 'Técnica, foco e potência.',
    description:
      'A arte das oito armas: socos, chutes, joelhadas e cotoveladas treinados com técnica e respeito. Condicionamento alto e cabeça no lugar.',
    benefits: ['Condicionamento e explosão', 'Disciplina e autoconfiança', 'Técnica de luta em ambiente de treino'],
    goals: { condicionamento: 3, forca: 2, peso: 2, qualidade: 2 },
    intensity: 'alta',
    periods: ['noite', 'manha'],
    slots: [
      { weekday: 1, start: '20:00', end: '21:00' },
      { weekday: 3, start: '20:00', end: '21:00' },
      { weekday: 6, start: '10:00', end: '11:00' },
    ],
    hue: '#b3161b',
    icon: 'swords',
    demoSchedule: true,
    active: true,
  },
  {
    slug: 'avaliacao-fisica',
    name: 'Avaliação física',
    kind: 'servico',
    status: 'a-confirmar',
    tagline: 'Seu ponto de partida, medido.',
    description:
      'Medidas, composição corporal e testes de movimento feitos por um profissional para entender de onde você parte e acompanhar a evolução com dados.',
    benefits: ['Linha de base para acompanhar a evolução', 'Treino ajustado ao seu momento', 'Reavaliações periódicas'],
    goals: { massa: 1, condicionamento: 1, peso: 2, forca: 1, qualidade: 2 },
    intensity: 'leve',
    periods: ['manha', 'tarde'],
    slots: [
      { weekday: 2, start: '08:00', end: '11:00' },
      { weekday: 4, start: '15:00', end: '18:00' },
    ],
    hue: '#d4d4d4',
    icon: 'clipboard',
    demoSchedule: true,
    active: true,
  },
  {
    slug: 'acompanhamento',
    name: 'Acompanhamento profissional',
    kind: 'servico',
    status: 'a-confirmar',
    tagline: 'Orientação para evoluir com segurança.',
    description:
      'Orientação na execução dos exercícios, ajustes de carga e revisão periódica da ficha para que cada treino tenha um porquê.',
    benefits: ['Execução orientada', 'Ajustes conforme sua evolução', 'Mais segurança para quem está começando'],
    goals: { massa: 2, forca: 2, peso: 2, condicionamento: 1, qualidade: 2 },
    intensity: 'leve',
    periods: ['manha', 'tarde', 'noite'],
    slots: [],
    hue: '#9a9a9a',
    icon: 'users',
    demoSchedule: false,
    active: true,
  },
]

export const goalLabels = {
  massa: 'Ganhar massa muscular',
  condicionamento: 'Melhorar o condicionamento',
  peso: 'Perder peso',
  forca: 'Desenvolver força',
  qualidade: 'Melhorar a qualidade de vida',
} as const

export const intensityLabels = { leve: 'Leve', moderada: 'Moderada', alta: 'Alta' } as const
export const periodLabels = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite' } as const
export const kindLabels = { individual: 'Individual', coletiva: 'Aula coletiva', servico: 'Serviço' } as const
