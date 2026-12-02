import type { Teacher } from '../../types'

/** EQUIPE FICTÍCIA — usada apenas no painel demonstrativo. Substituir pela equipe real. */
export const demoTeachers: Teacher[] = [
  { id: 't1', name: 'Ana Lima', role: 'Professora de musculação', modalities: ['musculacao', 'acompanhamento'], demo: true },
  { id: 't2', name: 'Bruno Costa', role: 'Professor de funcional', modalities: ['funcional'], demo: true },
  { id: 't3', name: 'Carla Nunes', role: 'Instrutora de dança', modalities: ['danca'], demo: true },
  { id: 't4', name: 'Diego Ramos', role: 'Instrutor de Muay Thai', modalities: ['muay-thai'], demo: true },
  { id: 't5', name: 'Elisa Souza', role: 'Avaliadora física', modalities: ['avaliacao-fisica'], demo: true },
]
