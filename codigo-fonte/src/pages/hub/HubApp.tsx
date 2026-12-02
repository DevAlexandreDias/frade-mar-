import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Route, Routes } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Bell, CalendarDays, Dumbbell, Home, MessageSquare, TrendingUp, Trophy, User, Wallet } from 'lucide-react'
import { AppShell, DemoGate } from '../../components/layout/AppShell'
import { useDemoSession } from '../../services/auth/auth'
import { useHubData, type HubData } from '../../features/hub/useHubData'
import { demoNotifications } from '../../config/demo/student'
import { useRouteAnnouncer } from '../../hooks'
import { HubBilling, HubCalendar, HubChallenge, HubDashboard, HubMessages, HubProfile, HubProgress, HubWorkout } from './HubPages'

const Ctx = createContext<HubData | null>(null)
export const useHub = () => {
  const c = useContext(Ctx)
  if (!c) throw new Error('useHub fora do HubApp')
  return c
}

const NAV = [
  { to: '/hub', label: 'Início', icon: Home, end: true },
  { to: '/hub/treino', label: 'Treino', icon: Dumbbell },
  { to: '/hub/evolucao', label: 'Evolução', icon: TrendingUp },
  { to: '/hub/conquistas', label: 'Conquistas', icon: Trophy },
  { to: '/hub/agenda', label: 'Calendário', icon: CalendarDays },
  { to: '/hub/financeiro', label: 'Mensalidade', icon: Wallet },
  { to: '/hub/mensagens', label: 'Recepção', icon: MessageSquare },
  { to: '/hub/perfil', label: 'Perfil', icon: User },
]

export default function HubApp() {
  const { session, signIn, signOut } = useDemoSession()
  useRouteAnnouncer('ProFire Hub | Área do aluno')
  if (session?.role !== 'aluno') {
    return (
      <DemoGate
        title="ProFire Hub"
        lead="A área do aluno da ProFire: ficha de treino, cargas, frequência, evolução e conquistas no bolso."
        bullets={['Ficha cadastrada pelo professor', 'Registro de cargas e repetições', 'Evolução de medidas e metas', 'FIRE CHALLENGE com medalhas e níveis']}
        note="Não há login real nesta versão: você entra como um aluno fictício e tudo o que registrar fica só neste navegador. Em produção, o acesso usa autenticação segura no servidor."
        onEnter={() => signIn('aluno')}
      />
    )
  }
  return <HubInner onSignOut={signOut} />
}

function HubInner({ onSignOut }: { onSignOut: () => void }) {
  const data = useHubData()
  return (
    <Ctx.Provider value={data}>
      <AppShell
        area="Hub"
        nav={NAV}
        primaryMobile={4}
        banner="Demonstração com dados fictícios — aluno, treinos e valores inventados."
        onSignOut={onSignOut}
        topRight={
          <>
            <Notifications />
            <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-ember to-flare font-display text-sm font-bold text-ink" aria-label={`Perfil de ${data.student.name}`}>
              LA
            </span>
          </>
        }
      >
        <Routes>
          <Route index element={<HubDashboard />} />
          <Route path="treino" element={<HubWorkout />} />
          <Route path="evolucao" element={<HubProgress />} />
          <Route path="conquistas" element={<HubChallenge />} />
          <Route path="agenda" element={<HubCalendar />} />
          <Route path="financeiro" element={<HubBilling />} />
          <Route path="mensagens" element={<HubMessages />} />
          <Route path="perfil" element={<HubProfile />} />
          <Route path="*" element={<HubDashboard />} />
        </Routes>
      </AppShell>
    </Ctx.Provider>
  )
}

function Notifications() {
  const { readNotifs, setReadNotifs, prefs } = useHub()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const visible = demoNotifications.filter((n) => (n.kind === 'treino' ? prefs.notifyWorkout : n.kind === 'conquista' ? prefs.notifyChallenge : prefs.notifyNotices))
  const unread = visible.filter((n) => !readNotifs.includes(n.id)).length

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={`Notificações${unread ? `, ${unread} não lidas` : ''}`} className="relative grid size-11 place-items-center rounded-full hover:bg-bone/5">
        <Bell size={20} aria-hidden />
        {unread > 0 && <span className="absolute right-2 top-2 grid size-4 place-items-center rounded-full bg-flare text-[10px] font-bold text-ink">{unread}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 top-12 z-50 w-[min(92vw,340px)] overflow-hidden rounded-[10px] border border-line bg-graphite shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="font-semibold">Notificações</p>
              <button type="button" className="min-h-9 text-sm font-semibold text-flare" onClick={() => setReadNotifs(visible.map((n) => n.id))}>
                Marcar como lidas
              </button>
            </div>
            {visible.length ? (
              <ul className="max-h-80 overflow-y-auto">
                {visible.map((n) => (
                  <li key={n.id} className="flex gap-3 border-b border-line/60 px-4 py-3 last:border-0">
                    <span className={`mt-1.5 size-2 shrink-0 rounded-full ${readNotifs.includes(n.id) ? 'bg-transparent' : 'bg-flare'}`} aria-hidden />
                    <div>
                      <p className="text-sm font-semibold">{n.title}</p>
                      <p className="text-sm text-bone/70">{n.body}</p>
                      <p className="mt-0.5 text-xs text-metal">{n.when}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-6 text-sm text-metal">Notificações desativadas no seu perfil.</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
