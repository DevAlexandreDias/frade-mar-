import { useMemo } from 'react'
import { buildAttendance, buildMeasurements, buildPayments, buildSetLogs, demoStudent, workoutPlan } from '../../config/demo/student'
import { usePersistentState } from '../../lib/storage'
import { toISODate } from '../../lib/dates'
import { computeChallenge } from '../../lib/challenge'
import type { SetLog } from '../../types'

/**
 * Dados do ProFire Hub (DEMO): base fictícia gerada + registros feitos pelo visitante no navegador.
 * Produção: GET /api/me/* (sempre filtrado pelo aluno da sessão no servidor).
 */
export function useHubData() {
  const today = useMemo(() => new Date(), [])
  const base = useMemo(
    () => ({
      attendance: buildAttendance(today),
      logs: buildSetLogs(today),
      measurements: buildMeasurements(today),
      payments: buildPayments(today),
    }),
    [today],
  )
  const [userLogs, setUserLogs] = usePersistentState<SetLog[]>('hub-logs', [])
  const [prefs, setPrefs] = usePersistentState('hub-prefs', { notifyWorkout: true, notifyChallenge: true, notifyNotices: true, publicRanking: false })
  const [readNotifs, setReadNotifs] = usePersistentState<string[]>('hub-notifs-read', [])

  const logs = useMemo(() => [...base.logs, ...userLogs].sort((a, b) => a.date.localeCompare(b.date)), [base.logs, userLogs])
  const attendance = useMemo(() => {
    const s = new Set(base.attendance)
    userLogs.forEach((l) => s.add(l.date))
    return [...s].sort()
  }, [base.attendance, userLogs])

  const maxLoad = (exerciseId: string) => Math.max(0, ...logs.filter((l) => l.exerciseId === exerciseId && l.reps >= 8).map((l) => l.load))

  const goals = [
    { id: 'freq', label: `Treinar ${demoStudent.weeklyTarget}x por semana`, unit: 'treinos nesta semana', current: 0, target: demoStudent.weeklyTarget },
    { id: 'supino', label: 'Supino reto: 60 kg × 8', unit: 'kg', current: maxLoad('supino'), target: 60 },
    { id: 'agachamento', label: 'Agachamento livre: 75 kg × 8', unit: 'kg', current: maxLoad('agachamento'), target: 75 },
    { id: 'remada', label: 'Remada curvada: 45 kg × 8', unit: 'kg', current: maxLoad('remada'), target: 45 },
  ]
  // frequência da semana corrente
  const weekStart = new Date(today)
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  goals[0].current = attendance.filter((d) => d >= toISODate(weekStart)).length

  const goalsReached = goals.filter((g) => g.id !== 'freq' && g.current >= g.target).length
  const challenge = computeChallenge(attendance, today, goalsReached)

  const addLog = (exerciseId: string, load: number, reps: number) =>
    setUserLogs((l) => [...l, { id: `u${Date.now()}`, date: toISODate(new Date()), exerciseId, load, reps }])

  // próximo treino: rodízio A → B → C após o último dia treinado
  const nextWorkout = workoutPlan[attendance.length % workoutPlan.length]

  return {
    today,
    student: demoStudent,
    plan: workoutPlan,
    attendance,
    logs,
    userLogs,
    addLog,
    measurements: base.measurements,
    payments: base.payments,
    goals,
    challenge,
    nextWorkout,
    prefs,
    setPrefs,
    readNotifs,
    setReadNotifs,
  }
}

export type HubData = ReturnType<typeof useHubData>
