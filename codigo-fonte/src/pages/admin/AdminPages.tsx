import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AlertTriangle, CheckCircle2, Clock, Download, ExternalLink, MessageCircle, Plus, RotateCcw, Search, Trash2 } from 'lucide-react'
import { crmStages, leadRepository, sourceLabels, useLeads } from '../../services/leads/leads'
import { useContent, useHours, useModalities, usePlans, useTeachers } from '../../services/siteData'
import { billingOptions, plans as defaultPlans } from '../../config/demo/plans'
import { modalities as defaultModalities, intensityLabels } from '../../config/demo/modalities'
import { defaultHours, weekdayLong } from '../../config/hours'
import { defaultContent } from '../../config/content'
import { academy, whatsappLink } from '../../config/academy'
import { workoutPlan } from '../../config/demo/student'
import { ChartCard, ChartTooltip, axisProps, chart } from '../../components/charts/ChartKit'
import { Check, CountUp, DemoTag, Field, Panel, Segmented, SelectField, Switch } from '../../components/ui/primitives'
import { Button } from '../../components/ui/Button'
import { Anatomy, muscleLabels } from '../../components/hub/Anatomy'
import { downloadCsv } from '../../lib/csv'
import { getOpenStatus, describeRanges } from '../../lib/hours'
import { fmtDate } from '../../lib/dates'
import { cn, money, number, uid } from '../../lib/format'
import { usePersistentState } from '../../lib/storage'
import { useNow } from '../../hooks'
import type { Billing, CrmStage, Exercise, Lead, LeadSource, MuscleGroup, Plan, WorkoutDay } from '../../types'

function PageTitle({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-[clamp(2.2rem,5vw,3.4rem)]">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-metal">{lead}</p>}
      </div>
      {children}
    </div>
  )
}

function Saved({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ok">
          <CheckCircle2 size={16} aria-hidden /> Salvo — já aparece no site
        </motion.span>
      )}
    </AnimatePresence>
  )
}

function useFlash() {
  const [on, setOn] = useState(false)
  return [on, () => (setOn(true), setTimeout(() => setOn(false), 2200))] as const
}

const timeAgo = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (m < 60) return `há ${Math.max(1, m)} min`
  const h = Math.round(m / 60)
  if (h < 24) return `há ${h} h`
  return `há ${Math.round(h / 24)} d`
}

/* ============================ VISÃO GERAL ============================ */
export function AdminOverview() {
  const leads = useLeads()
  const month = leads.filter((l) => Date.now() - new Date(l.createdAt).getTime() < 30 * 864e5)
  const enrollReq = leads.filter((l) => l.source === 'matricula').length
  const trials = leads.filter((l) => l.source === 'aula-experimental' || l.stage === 'experimental').length
  const won = leads.filter((l) => l.stage === 'matriculado').length
  const conv = leads.length ? won / leads.length : 0
  const baseline = [9, 12, 10, 14, 13, 17, 15]
  const thisWeek = leads.filter((l) => Date.now() - new Date(l.createdAt).getTime() < 7 * 864e5).length
  const weekly = [...baseline, thisWeek].map((v, i) => ({ semana: i === 7 ? 'Atual' : `S${i + 1}`, leads: v }))
  const funnel = crmStages.map((s) => ({ etapa: s.label, total: leads.filter((l) => l.stage === s.id).length }))
  const sources = (Object.keys(sourceLabels) as LeadSource[])
    .map((s) => ({ origem: sourceLabels[s], total: leads.filter((l) => l.source === s).length }))
    .filter((s) => s.total)
    .sort((a, b) => b.total - a.total)

  return (
    <div>
      <PageTitle title="Visão geral" lead="Indicadores comerciais e operacionais. Números com selo são fictícios; os leads incluem o que foi enviado pelo site neste navegador.">
        <DemoTag>Indicadores demonstrativos</DemoTag>
      </PageTitle>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {[
          { l: 'Alunos cadastrados', v: <CountUp to={412} />, h: 'fictício' },
          { l: 'Leads (30 dias)', v: <CountUp to={month.length} />, h: 'site + demo' },
          { l: 'Matrículas solicitadas', v: <CountUp to={enrollReq} />, h: 'pelo site' },
          { l: 'Aulas experimentais', v: <CountUp to={trials} />, h: 'agendadas' },
          { l: 'Taxa de conversão', v: <CountUp to={conv * 100} decimals={1} suffix="%" />, h: 'lead → matrícula' },
          { l: 'Mensalidades previstas', v: <span className="text-[1.6rem]">{money(6386000)}</span>, h: 'fictício, mês atual' },
        ].map((k) => (
          <div key={k.l} className="rounded-[8px] border border-line bg-graphite p-4">
            <p className="text-sm text-metal">{k.l}</p>
            <p className="mt-1 font-display text-[2.2rem] font-bold leading-none">{k.v}</p>
            <p className="mt-1.5 text-xs text-metal">{k.h}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <ChartCard title="Leads por semana" subtitle="Últimas 8 semanas (7 fictícias + semana atual)" className="xl:col-span-1">
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={weekly} margin={{ top: 8, right: 4, left: -26, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={chart.grid} />
                <XAxis dataKey="semana" {...axisProps} />
                <YAxis allowDecimals={false} {...axisProps} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} content={<ChartTooltip unit="leads" />} />
                <Bar dataKey="leads" name="Leads" fill={chart.series} radius={[4, 4, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
        <ChartCard title="Funil comercial" subtitle="Contatos em cada etapa do CRM">
          <HBar data={funnel} k="etapa" />
        </ChartCard>
        <ChartCard title="Origem dos contatos" subtitle="Onde o lead começou">
          <HBar data={sources} k="origem" />
        </ChartCard>
      </div>

      <ChartCard className="mt-4" title="Contatos recentes" action={<Button to="/admin/crm" size="sm" variant="outline">Abrir CRM</Button>}>
        <ul className="divide-y divide-line">
          {leads.slice(0, 6).map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="min-w-40 flex-1 font-semibold">
                {l.name} {l.demo && <span className="ml-1 text-xs font-normal text-metal">(fictício)</span>}
              </span>
              <span className="text-sm text-bone/75">{l.interest ?? '—'}</span>
              <span className="rounded-full bg-carbon px-2.5 py-0.5 text-xs">{sourceLabels[l.source]}</span>
              <span className="w-20 text-right text-xs text-metal">{timeAgo(l.createdAt)}</span>
            </li>
          ))}
        </ul>
      </ChartCard>
    </div>
  )
}

function HBar({ data, k }: { data: Record<string, string | number>[]; k: string }) {
  return (
    <div style={{ height: Math.max(160, data.length * 40) }}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 28, left: 8, bottom: 0 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis type="category" dataKey={k} width={118} {...axisProps} />
          <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} content={<ChartTooltip />} />
          <Bar dataKey="total" name="Total" fill={chart.series} radius={[0, 4, 4, 0]} maxBarSize={18} label={{ position: 'right', fill: '#f5f5f5', fontSize: 12 }} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/* ============================ CRM ============================ */
export function AdminCrm() {
  const leads = useLeads()
  const [q, setQ] = useState('')
  const [source, setSource] = useState<LeadSource | 'todas'>('todas')
  const [dragging, setDragging] = useState<string | null>(null)
  const [over, setOver] = useState<CrmStage | null>(null)
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const filtered = leads.filter((l) => (source === 'todas' || l.source === source) && (!q || norm(`${l.name} ${l.interest ?? ''} ${l.summary}`).includes(norm(q))))
  const usedSources = [...new Set(leads.map((l) => l.source))]

  return (
    <div>
      <PageTitle title="CRM comercial" lead="Do primeiro contato à matrícula. Arraste os cartões entre as etapas ou use o seletor de etapa em cada cartão." />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="relative min-w-60 flex-1 md:max-w-sm">
          <span className="sr-only">Buscar contato</span>
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-metal" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nome ou interesse" className="min-h-11 w-full rounded-[4px] border border-line bg-ink pl-10 pr-3 focus:border-flare focus:outline-none" />
        </label>
        <div className="scrollbar-none flex gap-2 overflow-x-auto">
          {(['todas', ...usedSources] as const).map((s) => (
            <button key={s} type="button" aria-pressed={source === s} onClick={() => setSource(s)} className={cn('min-h-10 shrink-0 rounded-full border px-3.5 text-sm font-semibold', source === s ? 'border-bone bg-bone text-ink' : 'border-line text-bone/75 hover:border-metal')}>
              {s === 'todas' ? 'Todas as origens' : sourceLabels[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8">
        {crmStages.map((stage) => {
          const items = filtered.filter((l) => l.stage === stage.id)
          return (
            <section
              key={stage.id}
              aria-label={`${stage.label}: ${items.length} contatos`}
              onDragOver={(e) => {
                e.preventDefault()
                setOver(stage.id)
              }}
              onDragLeave={() => setOver(null)}
              onDrop={() => {
                if (dragging) leadRepository.update(dragging, { stage: stage.id })
                setDragging(null)
                setOver(null)
              }}
              className={cn('flex w-[82vw] shrink-0 snap-start flex-col rounded-[10px] border bg-graphite p-3 transition-colors sm:w-72', over === stage.id ? 'border-flare' : 'border-line')}
            >
              <header className="mb-3 flex items-center justify-between px-1">
                <h2 className="font-display text-lg font-bold uppercase">{stage.label}</h2>
                <span className="rounded-full bg-carbon px-2 py-0.5 text-xs font-semibold tabular-nums">{items.length}</span>
              </header>
              <ul className="flex min-h-24 flex-1 flex-col gap-2">
                <AnimatePresence initial={false}>
                  {items.map((l) => (
                    <motion.li
                      key={l.id}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                    >
                      <div
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = 'move'
                          setDragging(l.id)
                        }}
                        onDragEnd={() => setDragging(null)}
                        className={cn('cursor-grab rounded-[8px] border border-line bg-ink p-3 active:cursor-grabbing', dragging === l.id && 'opacity-50')}
                      >
                        <LeadCard lead={l} />
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
                {!items.length && <li className="rounded-[8px] border border-dashed border-line p-4 text-center text-sm text-metal">Nenhum contato nesta etapa</li>}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}

function LeadCard({ lead }: { lead: Lead }) {
  return (
    <div>
      <div className="flex items-start justify-between gap-2">
        <p className="font-semibold leading-tight">{lead.name}</p>
        <span className="shrink-0 text-[11px] text-metal">{timeAgo(lead.createdAt)}</span>
      </div>
      <p className="mt-1 text-sm text-bone/75">{lead.interest ?? '—'}</p>
      <p className="mt-1 line-clamp-2 text-xs text-metal">{lead.summary}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-carbon px-2 py-0.5 text-[11px]">{sourceLabels[lead.source]}</span>
        {lead.demo && <span className="rounded-full bg-warn/10 px-2 py-0.5 text-[11px] text-warn">fictício</span>}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <label className="sr-only" htmlFor={`stage-${lead.id}`}>
          Etapa de {lead.name}
        </label>
        <select
          id={`stage-${lead.id}`}
          value={lead.stage}
          onChange={(e) => leadRepository.update(lead.id, { stage: e.target.value as CrmStage })}
          className="min-h-9 flex-1 rounded-[4px] border border-line bg-graphite px-2 text-xs"
        >
          {crmStages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        {lead.phone && !lead.demo && (
          <a href={`https://wa.me/55${lead.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="grid size-9 place-items-center rounded-[4px] border border-line text-ok hover:border-ok" aria-label={`WhatsApp de ${lead.name}`}>
            <MessageCircle size={15} aria-hidden />
          </a>
        )}
        <button type="button" onClick={() => leadRepository.remove(lead.id)} className="grid size-9 place-items-center rounded-[4px] border border-line text-metal hover:border-flare hover:text-flare" aria-label={`Remover ${lead.name}`}>
          <Trash2 size={15} aria-hidden />
        </button>
      </div>
    </div>
  )
}

/* ============================ MATRÍCULAS E AULAS ============================ */
function LeadTable({ rows, empty }: { rows: Lead[]; empty: string }) {
  return (
    rows.length ? (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-metal">
            <tr>
              <th scope="col" className="py-2 font-semibold">Nome</th>
              <th scope="col" className="py-2 font-semibold">Detalhes</th>
              <th scope="col" className="py-2 font-semibold">Etapa</th>
              <th scope="col" className="py-2 text-right font-semibold">Quando</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id} className="border-t border-line">
                <td className="py-3 font-semibold">
                  {l.name}
                  {l.demo && <span className="ml-1.5 text-xs font-normal text-metal">(fictício)</span>}
                </td>
                <td className="py-3 text-bone/75">{l.summary}</td>
                <td className="py-3">{crmStages.find((s) => s.id === l.stage)?.label}</td>
                <td className="py-3 text-right text-metal">{timeAgo(l.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <p className="py-6 text-metal">{empty}</p>
    )
  )
}

export function AdminEnrollments() {
  const leads = useLeads()
  const enroll = leads.filter((l) => l.source === 'matricula')
  const trials = leads.filter((l) => l.source === 'aula-experimental')
  return (
    <div>
      <PageTitle title="Matrículas e aulas" lead="Solicitações vindas do site. Faça uma matrícula ou agende uma aula pelo site e ela aparece aqui." />
      <div className="grid gap-4">
        <ChartCard title="Matrículas solicitadas" action={<Button to="/matricula" size="sm" variant="ghost"><ExternalLink size={15} aria-hidden /> Testar no site</Button>}>
          <LeadTable rows={enroll} empty="Nenhuma matrícula iniciada ainda." />
        </ChartCard>
        <ChartCard title="Aulas experimentais" action={<Button to="/" state={{ scrollTo: 'aula-experimental' }} size="sm" variant="ghost"><ExternalLink size={15} aria-hidden /> Testar no site</Button>}>
          <LeadTable rows={trials} empty="Nenhum agendamento ainda." />
        </ChartCard>
      </div>
    </div>
  )
}

/* ============================ MENSALIDADES ============================ */
const STUDENTS = ['Lucas Andrade', 'Marina Costa', 'Rodrigo Freitas', 'Paula Mendes', 'Igor Santos', 'Helena Duarte', 'Caio Barros', 'Sofia Ramos', 'Tiago Nunes', 'Laura Pires', 'Bruno Alves', 'Nina Torres']
export function AdminPayments() {
  const [filter, setFilter] = useState<'todos' | 'pago' | 'aberto' | 'atrasado'>('todos')
  const rows = useMemo(
    () =>
      STUDENTS.map((n, i) => {
        const plan = defaultPlans[i % 3]
        const status = i % 7 === 3 ? 'atrasado' : i % 3 === 1 ? 'aberto' : 'pago'
        return { aluno: n, plano: plan.name, valor: plan.prices.mensal ?? 0, vencimento: `${String(5 + (i % 4) * 5).padStart(2, '0')}/${String(new Date().getMonth() + 1).padStart(2, '0')}`, status }
      }),
    [],
  )
  const shown = rows.filter((r) => filter === 'todos' || r.status === filter)
  const sum = (s: string) => rows.filter((r) => r.status === s).reduce((a, r) => a + r.valor, 0)
  const badge = (s: string) =>
    s === 'pago' ? (
      <span className="inline-flex items-center gap-1 text-ok"><CheckCircle2 size={14} aria-hidden /> Pago</span>
    ) : s === 'aberto' ? (
      <span className="inline-flex items-center gap-1 text-bone/80"><Clock size={14} aria-hidden /> Em aberto</span>
    ) : (
      <span className="inline-flex items-center gap-1 text-flare"><AlertTriangle size={14} aria-hidden /> Atrasado</span>
    )
  return (
    <div>
      <PageTitle title="Mensalidades" lead="Situação das mensalidades do mês. Em produção, a baixa é automática pelo webhook do gateway.">
        <DemoTag>Alunos e valores fictícios</DemoTag>
      </PageTitle>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Panel className="p-4"><p className="text-sm text-metal">Recebido</p><p className="font-display text-3xl font-bold">{money(sum('pago'))}</p></Panel>
        <Panel className="p-4"><p className="text-sm text-metal">A receber</p><p className="font-display text-3xl font-bold">{money(sum('aberto'))}</p></Panel>
        <Panel className="p-4"><p className="text-sm text-metal">Em atraso</p><p className="font-display text-3xl font-bold text-flare">{money(sum('atrasado'))}</p></Panel>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Filtrar situação" value={filter} onChange={setFilter} options={[{ value: 'todos', label: 'Todos' }, { value: 'pago', label: 'Pagos' }, { value: 'aberto', label: 'Em aberto' }, { value: 'atrasado', label: 'Atrasados' }]} />
        <Button size="sm" variant="outline" onClick={() => downloadCsv('mensalidades-profire-demo.csv', shown.map((r) => ({ ...r, valor: number(r.valor / 100, 2) })))}>
          <Download size={15} aria-hidden /> Exportar CSV
        </Button>
      </div>
      <Panel className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-carbon text-metal">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Aluno</th>
              <th scope="col" className="px-4 py-3 font-semibold">Plano</th>
              <th scope="col" className="px-4 py-3 font-semibold">Vencimento</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Valor</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Situação</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.aluno} className="border-t border-line">
                <td className="px-5 py-3 font-semibold">{r.aluno}</td>
                <td className="px-4 py-3">{r.plano}</td>
                <td className="px-4 py-3 tabular-nums">{r.vencimento}</td>
                <td className="px-4 py-3 text-right tabular-nums">{money(r.valor)}</td>
                <td className="px-5 py-3 text-right">{badge(r.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  )
}

/* ============================ PLANOS ============================ */
export function AdminPlans() {
  const [plans, setPlans] = usePlans()
  const [content, setContent] = useContent()
  const [flash, doFlash] = useFlash()
  const update = (id: string, patch: Partial<Plan>) => {
    setPlans((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)))
    doFlash()
  }
  return (
    <div>
      <PageTitle title="Planos" lead="Edite nomes, descrições e valores. As alterações aparecem na hora na seção de planos e na matrícula online.">
        <Saved show={flash} />
      </PageTitle>
      <Panel className="mb-4 flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="font-semibold">Exibição de preços no site</p>
          <p className="text-sm text-metal">“Consultar valor” esconde todos os preços até a tabela oficial ser definida.</p>
        </div>
        <Segmented
          label="Exibição de preços"
          value={content.priceMode}
          onChange={(v) => {
            setContent({ ...content, priceMode: v })
            doFlash()
          }}
          options={[{ value: 'demo', label: 'Valores demonstrativos' }, { value: 'consult', label: 'Consultar valor' }]}
        />
      </Panel>
      <div className="grid gap-4 xl:grid-cols-3">
        {plans.map((p) => (
          <Panel key={p.id} className="p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-2xl font-bold uppercase">{p.name}</p>
              {p.demo && <DemoTag>Demo</DemoTag>}
            </div>
            <div className="mt-4 space-y-4">
              <Field label="Nome" value={p.name} onChange={(e) => update(p.id, { name: e.target.value.slice(0, 30) })} />
              <Field label="Resumo" value={p.summary} onChange={(e) => update(p.id, { summary: e.target.value.slice(0, 120) })} />
              <fieldset>
                <legend className="text-sm font-semibold">Valor mensal por periodicidade (R$)</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {billingOptions.map((b) => (
                    <label key={b.id} className="flex flex-col gap-1 text-xs text-metal">
                      {b.label}
                      <input
                        inputMode="decimal"
                        placeholder="Consultar"
                        value={p.prices[b.id] != null ? String((p.prices[b.id] as number) / 100).replace('.', ',') : ''}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/[^\d,]/g, '')
                          const cents = raw ? Math.round(Number(raw.replace(',', '.')) * 100) : null
                          update(p.id, { prices: { ...p.prices, [b.id as Billing]: cents } })
                        }}
                        className="min-h-11 rounded-[3px] border border-line bg-ink px-3 text-sm text-bone focus:border-flare focus:outline-none"
                      />
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="divide-y divide-line border-t border-line">
                <Switch checked={p.active} onChange={(v) => update(p.id, { active: v })} label="Ativo no site" />
                <Switch checked={!!p.featured} onChange={(v) => setPlans((ps) => ps.map((x) => ({ ...x, featured: x.id === p.id ? v : false })))} label="Destacar como recomendado" />
              </div>
            </div>
          </Panel>
        ))}
      </div>
      <Button className="mt-6" variant="ghost" size="sm" onClick={() => setPlans(defaultPlans)}>
        <RotateCcw size={15} aria-hidden /> Restaurar planos padrão
      </Button>
    </div>
  )
}

/* ============================ MODALIDADES ============================ */
export function AdminModalities() {
  const [mods, setMods] = useModalities()
  const [flash, doFlash] = useFlash()
  const update = (slug: string, patch: Partial<(typeof mods)[number]>) => {
    setMods((ms) => ms.map((m) => (m.slug === slug ? { ...m, ...patch } : m)))
    doFlash()
  }
  return (
    <div>
      <PageTitle title="Modalidades" lead="Confirme as modalidades oferecidas, ajuste textos e oculte o que a academia não oferece.">
        <Saved show={flash} />
      </PageTitle>
      <div className="grid gap-3">
        {mods.map((m) => (
          <Panel key={m.slug} className="grid gap-4 p-5 lg:grid-cols-[14rem_1fr_auto] lg:items-start">
            <div>
              <p className="font-display text-2xl font-bold uppercase" style={{ color: m.active ? undefined : '#9a9a9a' }}>
                {m.name}
              </p>
              <p className={cn('mt-1 text-sm', m.status === 'confirmado' ? 'text-ok' : 'text-warn')}>{m.status === 'confirmado' ? 'Confirmada pela academia' : 'A confirmar'}</p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Chamada" value={m.tagline} onChange={(e) => update(m.slug, { tagline: e.target.value.slice(0, 80) })} />
              <SelectField label="Intensidade" value={m.intensity} onChange={(e) => update(m.slug, { intensity: e.target.value as typeof m.intensity })} options={Object.entries(intensityLabels).map(([value, label]) => ({ value, label }))} />
            </div>
            <div className="flex flex-col gap-1 lg:w-56">
              <Switch checked={m.active} onChange={(v) => update(m.slug, { active: v })} label="Exibir no site" />
              <Switch checked={m.status === 'confirmado'} onChange={(v) => update(m.slug, { status: v ? 'confirmado' : 'a-confirmar' })} label="Confirmada" />
            </div>
          </Panel>
        ))}
      </div>
      <Button className="mt-6" variant="ghost" size="sm" onClick={() => setMods(defaultModalities)}>
        <RotateCcw size={15} aria-hidden /> Restaurar padrão
      </Button>
    </div>
  )
}

/* ============================ PROFESSORES ============================ */
export function AdminTeachers() {
  const [teachers, setTeachers] = useTeachers()
  const [mods] = useModalities()
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [sel, setSel] = useState<string[]>([])
  const [err, setErr] = useState('')
  const add = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 3) return setErr('Informe o nome do professor.')
    setTeachers((t) => [...t, { id: uid('t'), name: name.trim(), role: role.trim() || 'Professor(a)', modalities: sel, demo: false }])
    setName('')
    setRole('')
    setSel([])
    setErr('')
  }
  return (
    <div>
      <PageTitle title="Professores" lead="Equipe e modalidades de cada profissional. A lista atual é fictícia — substitua pela equipe real da ProFire." />
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-carbon text-metal">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Nome</th>
                <th scope="col" className="px-4 py-3 font-semibold">Função</th>
                <th scope="col" className="px-4 py-3 font-semibold">Modalidades</th>
                <th scope="col" className="px-4 py-3"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {teachers.map((t) => (
                <tr key={t.id} className="border-t border-line">
                  <td className="px-5 py-3 font-semibold">
                    {t.name} {t.demo && <span className="ml-1 text-xs font-normal text-warn">fictício</span>}
                  </td>
                  <td className="px-4 py-3 text-bone/80">{t.role}</td>
                  <td className="px-4 py-3 text-bone/80">{t.modalities.map((s) => mods.find((m) => m.slug === s)?.name ?? s).join(', ') || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => setTeachers((ts) => ts.filter((x) => x.id !== t.id))} className="grid size-9 place-items-center rounded-[4px] text-metal hover:text-flare" aria-label={`Remover ${t.name}`}>
                      <Trash2 size={15} aria-hidden />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel className="p-5">
          <form onSubmit={add} className="space-y-4" noValidate>
            <h2 className="font-display text-xl font-bold uppercase">Adicionar professor</h2>
            <Field label="Nome" value={name} onChange={(e) => setName(e.target.value.slice(0, 80))} error={err} />
            <Field label="Função" optional value={role} onChange={(e) => setRole(e.target.value.slice(0, 60))} placeholder="Ex.: Professor de musculação" />
            <fieldset>
              <legend className="text-sm font-semibold">Modalidades</legend>
              <div className="mt-2 grid gap-2">
                {mods.map((m) => (
                  <Check key={m.slug} checked={sel.includes(m.slug)} onChange={(v) => setSel((s) => (v ? [...s, m.slug] : s.filter((x) => x !== m.slug)))}>
                    {m.name}
                  </Check>
                ))}
              </div>
            </fieldset>
            <Button type="submit">
              <Plus size={16} aria-hidden /> Adicionar
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  )
}

/* ============================ HORÁRIOS ============================ */
export function AdminHours() {
  const [hours, setHours] = useHours()
  const [flash, doFlash] = useFlash()
  const now = useNow()
  const status = getOpenStatus(hours, now, academy.timezone)
  const [sp, setSp] = useState({ date: '', label: '', closed: true, open: '08:00', close: '12:00' })
  const setDay = (wd: number, ranges: typeof hours.days[number]) => {
    const days = [...hours.days]
    days[wd] = ranges
    setHours({ ...hours, days })
    doFlash()
  }
  return (
    <div>
      <PageTitle title="Horários" lead="O indicador “Aberta agora” do site, o rodapé e o FIRE ASSIST usam estes horários automaticamente.">
        <Saved show={flash} />
      </PageTitle>
      <Panel className="mb-4 flex flex-wrap items-center gap-3 p-4">
        <span className={cn('size-2.5 rounded-full', status.open ? 'bg-ok' : 'bg-metal')} aria-hidden />
        <p>
          <strong>{status.headline}</strong> <span className="text-metal">— {status.detail} (fuso {academy.timezone})</span>
        </p>
      </Panel>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Panel className="divide-y divide-line">
          {[1, 2, 3, 4, 5, 6, 0].map((wd) => (
            <div key={wd} className="flex flex-wrap items-center gap-3 p-4">
              <p className="w-36 font-semibold">{weekdayLong[wd]}</p>
              <div className="flex flex-1 flex-wrap items-center gap-2">
                {hours.days[wd].map((r, i) => (
                  <span key={i} className="flex items-center gap-1.5 rounded-[4px] border border-line bg-ink p-1.5">
                    <label className="sr-only" htmlFor={`o${wd}${i}`}>Abre</label>
                    <input id={`o${wd}${i}`} type="time" value={r.open} onChange={(e) => setDay(wd, hours.days[wd].map((x, j) => (j === i ? { ...x, open: e.target.value } : x)))} className="min-h-9 rounded-[3px] bg-transparent px-1 text-sm [color-scheme:dark]" />
                    <span className="text-metal">às</span>
                    <label className="sr-only" htmlFor={`c${wd}${i}`}>Fecha</label>
                    <input id={`c${wd}${i}`} type="time" value={r.close} onChange={(e) => setDay(wd, hours.days[wd].map((x, j) => (j === i ? { ...x, close: e.target.value } : x)))} className="min-h-9 rounded-[3px] bg-transparent px-1 text-sm [color-scheme:dark]" />
                    <button type="button" onClick={() => setDay(wd, hours.days[wd].filter((_, j) => j !== i))} className="grid size-8 place-items-center text-metal hover:text-flare" aria-label={`Remover faixa de ${weekdayLong[wd]}`}>
                      <Trash2 size={14} aria-hidden />
                    </button>
                  </span>
                ))}
                {!hours.days[wd].length && <span className="text-sm text-metal">Fechado</span>}
                <button type="button" onClick={() => setDay(wd, [...hours.days[wd], { open: '14:00', close: '17:00' }])} className="inline-flex min-h-9 items-center gap-1 rounded-[4px] px-2 text-sm font-semibold text-flare hover:bg-flare/10">
                  <Plus size={14} aria-hidden /> Faixa
                </button>
              </div>
            </div>
          ))}
        </Panel>
        <Panel className="p-5">
          <h2 className="font-display text-xl font-bold uppercase">Feriados e datas especiais</h2>
          <ul className="mt-3 space-y-2">
            {hours.special.map((s) => (
              <li key={s.date} className="flex items-center justify-between gap-3 rounded-[6px] bg-ink p-3 text-sm">
                <span>
                  <strong>{fmtDate(s.date)}</strong> — {s.label}: {describeRanges(s.ranges)}
                </span>
                <button type="button" onClick={() => (setHours({ ...hours, special: hours.special.filter((x) => x.date !== s.date) }), doFlash())} className="grid size-9 place-items-center text-metal hover:text-flare" aria-label={`Remover ${s.label}`}>
                  <Trash2 size={15} aria-hidden />
                </button>
              </li>
            ))}
            {!hours.special.length && <li className="text-sm text-metal">Nenhuma data especial cadastrada.</li>}
          </ul>
          <form
            className="mt-5 space-y-3 border-t border-line pt-5"
            onSubmit={(e) => {
              e.preventDefault()
              if (!sp.date || !sp.label.trim()) return
              const entry = { date: sp.date, label: sp.label.trim().slice(0, 60), ranges: sp.closed ? [] : [{ open: sp.open, close: sp.close }] }
              setHours({ ...hours, special: [...hours.special.filter((x) => x.date !== sp.date), entry].sort((a, b) => a.date.localeCompare(b.date)) })
              setSp({ ...sp, date: '', label: '' })
              doFlash()
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <Field label="Data" type="date" value={sp.date} onChange={(e) => setSp({ ...sp, date: e.target.value })} className="[color-scheme:dark]" />
              <Field label="Descrição" placeholder="Ex.: Natal" value={sp.label} onChange={(e) => setSp({ ...sp, label: e.target.value })} />
            </div>
            <Check checked={sp.closed} onChange={(v) => setSp({ ...sp, closed: v })}>
              Academia fechada nesta data
            </Check>
            {!sp.closed && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Abre" type="time" value={sp.open} onChange={(e) => setSp({ ...sp, open: e.target.value })} className="[color-scheme:dark]" />
                <Field label="Fecha" type="time" value={sp.close} onChange={(e) => setSp({ ...sp, close: e.target.value })} className="[color-scheme:dark]" />
              </div>
            )}
            <Button type="submit" size="sm">
              <Plus size={15} aria-hidden /> Adicionar data
            </Button>
          </form>
          <Button className="mt-6" variant="ghost" size="sm" onClick={() => (setHours(defaultHours), doFlash())}>
            <RotateCcw size={15} aria-hidden /> Restaurar horários divulgados
          </Button>
        </Panel>
      </div>
    </div>
  )
}

/* ============================ FICHAS DE TREINO ============================ */
const FICHA_STUDENTS = [
  { id: 'lucas', name: 'Lucas Andrade' },
  { id: 'marina', name: 'Marina Costa' },
  { id: 'rodrigo', name: 'Rodrigo Freitas' },
]
export function AdminWorkouts() {
  const [store, setStore] = usePersistentState<Record<string, WorkoutDay[]>>('admin-workouts', { lucas: workoutPlan })
  const [student, setStudent] = useState('lucas')
  const days: WorkoutDay[] = store[student] ?? [
    { id: 'A', label: 'Treino A', focus: 'A definir', exercises: [] },
    { id: 'B', label: 'Treino B', focus: 'A definir', exercises: [] },
  ]
  const [dayId, setDayId] = useState('A')
  const day = days.find((d) => d.id === dayId) ?? days[0]
  const [form, setForm] = useState({ name: '', sets: '3', reps: '10', load: '', muscles: [] as MuscleGroup[] })
  const [err, setErr] = useState('')
  const save = (next: WorkoutDay[]) => setStore({ ...store, [student]: next })
  const add = (e: React.FormEvent) => {
    e.preventDefault()
    if (form.name.trim().length < 3) return setErr('Informe o nome do exercício.')
    if (!form.muscles.length) return setErr('Selecione ao menos um grupo muscular.')
    const ex: Exercise = { id: uid('ex'), name: form.name.trim(), sets: Number(form.sets) || 3, reps: form.reps || '10', load: form.load ? Number(form.load.replace(',', '.')) : undefined, muscles: form.muscles }
    save(days.map((d) => (d.id === day.id ? { ...d, exercises: [...d.exercises, ex] } : d)))
    setForm({ name: '', sets: '3', reps: '10', load: '', muscles: [] })
    setErr('')
  }
  return (
    <div>
      <PageTitle title="Fichas de treino" lead="O professor monta a ficha e o aluno vê no ProFire Hub. Alunos fictícios." />
      <div className="mb-5 flex flex-wrap items-end gap-4">
        <SelectField label="Aluno" value={student} onChange={(e) => setStudent(e.target.value)} options={FICHA_STUDENTS.map((s) => ({ value: s.id, label: `${s.name} (fictício)` }))} className="min-w-64" />
        <Segmented label="Dia de treino" value={day.id} onChange={setDayId} options={days.map((d) => ({ value: d.id, label: d.label }))} />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <Panel className="p-5">
            <h2 className="font-display text-xl font-bold uppercase">
              {day.label} — {day.focus}
            </h2>
            {day.exercises.length ? (
              <ol className="mt-4 divide-y divide-line">
                {day.exercises.map((e, i) => (
                  <li key={e.id} className="flex items-start gap-3 py-3">
                    <span className="w-6 font-display text-lg font-bold text-metal">{i + 1}</span>
                    <div className="flex-1">
                      <p className="font-semibold">{e.name}</p>
                      <p className="text-sm text-metal">
                        {e.sets} × {e.reps}
                        {e.load ? ` — ${e.load} kg` : ''} — {e.muscles.map((m) => muscleLabels[m]).join(', ')}
                      </p>
                    </div>
                    <button type="button" onClick={() => save(days.map((d) => (d.id === day.id ? { ...d, exercises: d.exercises.filter((x) => x.id !== e.id) } : d)))} className="grid size-9 place-items-center text-metal hover:text-flare" aria-label={`Remover ${e.name}`}>
                      <Trash2 size={15} aria-hidden />
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 text-metal">Nenhum exercício neste dia. Adicione o primeiro abaixo.</p>
            )}
          </Panel>
          <Panel className="p-5">
            <form onSubmit={add} noValidate className="space-y-4">
              <h2 className="font-display text-xl font-bold uppercase">Adicionar exercício</h2>
              <div className="grid gap-3 sm:grid-cols-4">
                <Field className="sm:col-span-4" label="Exercício" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value.slice(0, 60) })} placeholder="Ex.: Agachamento livre" />
                <Field label="Séries" inputMode="numeric" value={form.sets} onChange={(e) => setForm({ ...form, sets: e.target.value.replace(/\D/g, '').slice(0, 2) })} />
                <Field label="Repetições" value={form.reps} onChange={(e) => setForm({ ...form, reps: e.target.value.slice(0, 8) })} />
                <Field label="Carga (kg)" optional inputMode="decimal" value={form.load} onChange={(e) => setForm({ ...form, load: e.target.value.replace(/[^\d,]/g, '').slice(0, 5) })} />
              </div>
              <fieldset>
                <legend className="text-sm font-semibold">Grupos musculares</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(Object.keys(muscleLabels) as MuscleGroup[]).map((m) => {
                    const on = form.muscles.includes(m)
                    return (
                      <button key={m} type="button" aria-pressed={on} onClick={() => setForm({ ...form, muscles: on ? form.muscles.filter((x) => x !== m) : [...form.muscles, m] })} className={cn('min-h-9 rounded-full border px-3 text-sm', on ? 'border-flare bg-flare/15 text-bone' : 'border-line text-bone/75')}>
                        {muscleLabels[m]}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
              {err && <p className="text-sm text-flare" role="alert">{err}</p>}
              <Button type="submit" size="sm">
                <Plus size={15} aria-hidden /> Adicionar à ficha
              </Button>
            </form>
          </Panel>
        </div>
        <ChartCard title="Prévia muscular" subtitle="Grupos do dia selecionado (mais os marcados no formulário)">
          <Anatomy active={[...new Set([...day.exercises.flatMap((e) => e.muscles), ...form.muscles])]} />
        </ChartCard>
      </div>
    </div>
  )
}

/* ============================ CONTEÚDO DO SITE ============================ */
export function AdminContent() {
  const [content, setContent] = useContent()
  const [draft, setDraft] = useState(content)
  const [flash, doFlash] = useFlash()
  const set = (path: 'hero' | 'about', key: string, v: string) => setDraft((d) => ({ ...d, [path]: { ...d[path], [key]: v } }))
  return (
    <div>
      <PageTitle title="Conteúdo do site" lead="Textos principais da página inicial. Salve para publicar na demonstração.">
        <Saved show={flash} />
      </PageTitle>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setContent(draft)
          doFlash()
        }}
        className="grid gap-4 xl:grid-cols-2"
      >
        <Panel className="space-y-4 p-5">
          <h2 className="font-display text-xl font-bold uppercase">Primeira dobra</h2>
          <Field label="Título — linha 1" value={draft.hero.titleTop} onChange={(e) => set('hero', 'titleTop', e.target.value.slice(0, 24))} />
          <Field label="Título — linha 2" value={draft.hero.titleBottom} onChange={(e) => set('hero', 'titleBottom', e.target.value.slice(0, 24))} />
          <Field label="Subtítulo" value={draft.hero.subtitle} onChange={(e) => set('hero', 'subtitle', e.target.value.slice(0, 160))} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Botão principal" value={draft.hero.ctaPrimary} onChange={(e) => set('hero', 'ctaPrimary', e.target.value.slice(0, 24))} />
            <Field label="Botão secundário" value={draft.hero.ctaSecondary} onChange={(e) => set('hero', 'ctaSecondary', e.target.value.slice(0, 24))} />
          </div>
        </Panel>
        <Panel className="space-y-4 p-5">
          <h2 className="font-display text-xl font-bold uppercase">Mais que uma academia</h2>
          <Field label="Título" value={draft.about.title} onChange={(e) => set('about', 'title', e.target.value.slice(0, 40))} />
          <Field label="Chamada" value={draft.about.lead} onChange={(e) => set('about', 'lead', e.target.value.slice(0, 160))} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="about-body" className="text-sm font-semibold">
              Texto
            </label>
            <textarea id="about-body" rows={5} value={draft.about.body} onChange={(e) => set('about', 'body', e.target.value.slice(0, 500))} className="rounded-[3px] border border-line bg-ink/60 p-4 focus:border-flare focus:outline-none" />
          </div>
          <Field label="Aviso no topo do site" optional hint="Ex.: Horário especial no feriado de 25/12. Deixe vazio para ocultar." value={draft.announcement} onChange={(e) => setDraft({ ...draft, announcement: e.target.value.slice(0, 120) })} />
        </Panel>
        <div className="flex flex-wrap items-center gap-3 xl:col-span-2">
          <Button type="submit">Salvar e publicar</Button>
          <Button to="/" variant="outline">
            <ExternalLink size={15} aria-hidden /> Ver no site
          </Button>
          <Button variant="ghost" onClick={() => (setDraft(defaultContent), setContent(defaultContent), doFlash())}>
            <RotateCcw size={15} aria-hidden /> Restaurar textos padrão
          </Button>
        </div>
      </form>
    </div>
  )
}

/* ============================ RELATÓRIOS ============================ */
export function AdminReports() {
  const leads = useLeads()
  const [plans] = usePlans()
  const [mods] = useModalities()
  const [hours] = useHours()
  const stamp = new Date().toISOString().slice(0, 10)
  const reports = [
    {
      title: 'Leads e CRM',
      desc: 'Todos os contatos, origem, interesse e etapa.',
      run: () => downloadCsv(`leads-profire-${stamp}.csv`, leads.map((l) => ({ data: new Date(l.createdAt).toLocaleString('pt-BR'), nome: l.name, telefone: l.phone ?? '', origem: sourceLabels[l.source], interesse: l.interest ?? '', etapa: crmStages.find((s) => s.id === l.stage)?.label, resumo: l.summary, ficticio: l.demo ? 'sim' : 'não' }))),
    },
    {
      title: 'Planos',
      desc: 'Valores por periodicidade e status de exibição.',
      run: () => downloadCsv(`planos-profire-${stamp}.csv`, plans.map((p) => ({ plano: p.name, ativo: p.active ? 'sim' : 'não', ...Object.fromEntries(billingOptions.map((b) => [b.label, p.prices[b.id] != null ? number((p.prices[b.id] as number) / 100, 2) : 'consultar'])) }))),
    },
    {
      title: 'Modalidades',
      desc: 'Modalidades, intensidade e confirmação.',
      run: () => downloadCsv(`modalidades-profire-${stamp}.csv`, mods.map((m) => ({ modalidade: m.name, tipo: m.kind, intensidade: m.intensity, confirmada: m.status === 'confirmado' ? 'sim' : 'não', exibida: m.active ? 'sim' : 'não' }))),
    },
    {
      title: 'Horários',
      desc: 'Funcionamento semanal e datas especiais.',
      run: () =>
        downloadCsv(`horarios-profire-${stamp}.csv`, [
          ...[1, 2, 3, 4, 5, 6, 0].map((wd) => ({ dia: weekdayLong[wd], horario: describeRanges(hours.days[wd]) })),
          ...hours.special.map((s) => ({ dia: `${fmtDate(s.date)} (${s.label})`, horario: describeRanges(s.ranges) })),
        ]),
    },
  ]
  return (
    <div>
      <PageTitle title="Relatórios" lead="Exportação em CSV (abre no Excel e no Google Planilhas). Células que começam com =, +, - ou @ são neutralizadas para evitar injeção de fórmulas." />
      <div className="grid gap-3 md:grid-cols-2">
        {reports.map((r) => (
          <Panel key={r.title} className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="font-display text-xl font-bold uppercase">{r.title}</p>
              <p className="text-sm text-metal">{r.desc}</p>
            </div>
            <Button size="sm" variant="outline" onClick={r.run}>
              <Download size={15} aria-hidden /> CSV
            </Button>
          </Panel>
        ))}
      </div>
      <p className="mt-6 text-sm text-metal">
        Em produção, os relatórios são gerados no servidor (GET /api/admin/reports) apenas para usuários autorizados. <Link to="/privacidade" className="text-flare underline underline-offset-2">Privacidade</Link>
      </p>
      <p className="mt-2 text-sm text-metal">WhatsApp da academia: <a className="text-flare" href={whatsappLink()} target="_blank" rel="noopener noreferrer">{academy.whatsapp.display}</a></p>
    </div>
  )
}
