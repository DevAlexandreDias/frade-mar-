import type { WeeklyHours } from '../types'

/**
 * HORÁRIOS DIVULGADOS PELA PROFIRE
 * Segunda a sexta: 5h30 às 22h · Sábado: 8h às 12h e 14h às 17h · Domingo: 8h às 12h
 *
 * `special`: feriados e horários especiais. Lista vazia = sem alterações cadastradas.
 * Exemplo:
 *   { date: '2026-12-25', label: 'Natal', ranges: [] }                         // fechado
 *   { date: '2026-12-31', label: 'Véspera de Ano-Novo', ranges: [{ open: '06:00', close: '12:00' }] }
 * O painel administrativo também permite cadastrar datas especiais.
 */
export const defaultHours: WeeklyHours = {
  days: [
    [{ open: '08:00', close: '12:00' }], // domingo
    [{ open: '05:30', close: '22:00' }],
    [{ open: '05:30', close: '22:00' }],
    [{ open: '05:30', close: '22:00' }],
    [{ open: '05:30', close: '22:00' }],
    [{ open: '05:30', close: '22:00' }],
    [
      { open: '08:00', close: '12:00' },
      { open: '14:00', close: '17:00' },
    ], // sábado
  ],
  special: [],
}

export const weekdayNames = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'] as const
export const weekdayLong = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
] as const
