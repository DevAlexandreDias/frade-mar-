import { Route, Routes } from 'react-router'
import { BarChart3, CalendarClock, ClipboardList, Dumbbell, FileDown, FileText, Kanban, LayoutDashboard, Tags, UserCog, Wallet } from 'lucide-react'
import { AppShell, DemoGate } from '../../components/layout/AppShell'
import { useDemoSession } from '../../services/auth/auth'
import { useRouteAnnouncer } from '../../hooks'
import { AdminContent, AdminCrm, AdminEnrollments, AdminHours, AdminModalities, AdminOverview, AdminPayments, AdminPlans, AdminReports, AdminTeachers, AdminWorkouts } from './AdminPages'

const NAV = [
  { to: '/admin', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/admin/crm', label: 'CRM', icon: Kanban },
  { to: '/admin/matriculas', label: 'Matrículas', icon: ClipboardList },
  { to: '/admin/mensalidades', label: 'Mensalidades', icon: Wallet },
  { to: '/admin/planos', label: 'Planos', icon: Tags },
  { to: '/admin/modalidades', label: 'Modalidades', icon: Dumbbell },
  { to: '/admin/professores', label: 'Professores', icon: UserCog },
  { to: '/admin/horarios', label: 'Horários', icon: CalendarClock },
  { to: '/admin/fichas', label: 'Fichas de treino', icon: BarChart3 },
  { to: '/admin/conteudo', label: 'Conteúdo do site', icon: FileText },
  { to: '/admin/relatorios', label: 'Relatórios', icon: FileDown },
]

export default function AdminApp() {
  const { session, signIn, signOut } = useDemoSession()
  useRouteAnnouncer('Painel ProFire | Gestão')
  if (session?.role !== 'admin') {
    return (
      <DemoGate
        title="Painel da academia"
        lead="Gestão comercial e operacional da ProFire: leads, matrículas, planos, horários, fichas e conteúdo do site em um só lugar."
        bullets={['CRM do primeiro contato à matrícula', 'Indicadores de conversão e mensalidades', 'Planos, modalidades, horários e textos do site editáveis', 'Exportação de relatórios em CSV']}
        note="Esta tela não tem senha porque é uma demonstração com dados fictícios. A versão de produção exige autenticação no servidor, MFA para administradores e permissões por papel (recepção, professor, admin)."
        onEnter={() => signIn('admin')}
      />
    )
  }
  return (
    <AppShell area="Painel" nav={NAV} primaryMobile={4} banner="Painel demonstrativo — indicadores e cadastros fictícios. Sem autenticação real nesta versão." onSignOut={signOut}>
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="crm" element={<AdminCrm />} />
        <Route path="matriculas" element={<AdminEnrollments />} />
        <Route path="mensalidades" element={<AdminPayments />} />
        <Route path="planos" element={<AdminPlans />} />
        <Route path="modalidades" element={<AdminModalities />} />
        <Route path="professores" element={<AdminTeachers />} />
        <Route path="horarios" element={<AdminHours />} />
        <Route path="fichas" element={<AdminWorkouts />} />
        <Route path="conteudo" element={<AdminContent />} />
        <Route path="relatorios" element={<AdminReports />} />
        <Route path="*" element={<AdminOverview />} />
      </Routes>
    </AppShell>
  )
}
