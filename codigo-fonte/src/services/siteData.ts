import { usePersistentState } from '../lib/storage'
import { defaultHours } from '../config/hours'
import { modalities as defaultModalities } from '../config/demo/modalities'
import { plans as defaultPlans } from '../config/demo/plans'
import { demoTeachers } from '../config/demo/team'
import { defaultContent, type SiteContent } from '../config/content'
import type { Modality, Plan, Teacher, WeeklyHours } from '../types'

/**
 * Fonte de dados do site na DEMONSTRAÇÃO: configs + edições feitas no painel admin (localStorage).
 * Em produção: GET /api/site/* no FastAPI (ver src/services/api/contracts.ts).
 */
export const useHours = () => usePersistentState<WeeklyHours>('hours', defaultHours)
export const useModalities = () => usePersistentState<Modality[]>('modalities', defaultModalities)
export const usePlans = () => usePersistentState<Plan[]>('plans', defaultPlans)
export const useTeachers = () => usePersistentState<Teacher[]>('teachers', demoTeachers)
export const useContent = () => usePersistentState<SiteContent>('content', defaultContent)
