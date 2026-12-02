import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Check as CheckIcon, CheckCircle2, Copy, CreditCard, Loader2, MessageCircle, QrCode, Store } from 'lucide-react'
import { usePlans, useContent } from '../services/siteData'
import { billingOptions } from '../config/demo/plans'
import { priceFor } from '../sections/Plans'
import { paymentGateway, type CheckoutSession, type PaymentMethod } from '../services/payments/gateway'
import { leadRepository } from '../services/leads/leads'
import { whatsappLink } from '../config/academy'
import { usePersistentState, removeKey } from '../lib/storage'
import { cn, isValidEmail, isValidPhone, maskPhone, money, uid } from '../lib/format'
import { useRouteAnnouncer, usePrefersReducedMotion } from '../hooks'
import { Button } from '../components/ui/Button'
import { Check, DemoTag, Field, Segmented } from '../components/ui/primitives'
import type { Billing } from '../types'

const STEPS = ['Plano', 'Dados', 'Revisão', 'Pagamento', 'Confirmação']

interface Draft {
  planId: string
  billing: Billing
  name: string
  email: string
  phone: string
  adult: boolean
  accept: boolean
}

export default function Enroll() {
  useRouteAnnouncer('Matrícula online | ProFire')
  const [params] = useSearchParams()
  const [plans] = usePlans()
  const [content] = useContent()
  const active = plans.filter((p) => p.active)
  const reduce = usePrefersReducedMotion()
  const [draft, setDraft] = usePersistentState<Draft>('enroll-draft', () => ({
    planId: params.get('plano') ?? active.find((p) => p.featured)?.id ?? active[0]?.id ?? '',
    billing: (params.get('periodo') as Billing) ?? 'mensal',
    name: '',
    email: '',
    phone: '',
    adult: false,
    accept: false,
  }))
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [method, setMethod] = useState<PaymentMethod>('pix')
  const [session, setSession] = useState<CheckoutSession | null>(null)
  const [loading, setLoading] = useState(false)
  const [protocol] = useState(() => uid('PF').slice(3, 11).toUpperCase())

  // Parâmetros da URL têm prioridade quando o visitante chega por um botão "Escolher plano"
  useEffect(() => {
    const p = params.get('plano')
    const b = params.get('periodo') as Billing | null
    if (p && p !== draft.planId) setDraft((d) => ({ ...d, planId: p }))
    if (b && b !== draft.billing) setDraft((d) => ({ ...d, billing: b }))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const plan = active.find((p) => p.id === draft.planId) ?? active[0]
  const price = plan ? priceFor(plan, draft.billing, content.priceMode) : null
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))

  const go = (to: number) => {
    setDir(to > step ? 1 : -1)
    setStep(to)
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  const validateData = () => {
    const e: Record<string, string> = {}
    if (draft.name.trim().split(/\s+/).length < 2) e.name = 'Informe nome e sobrenome.'
    if (!isValidEmail(draft.email)) e.email = 'Confira o e-mail: ex.: nome@email.com.'
    if (!isValidPhone(draft.phone)) e.phone = 'Informe o WhatsApp com DDD.'
    if (!draft.adult) e.adult = 'Menores de 18 anos fazem a matrícula na recepção, com o responsável.'
    setErrors(e)
    return !Object.keys(e).length
  }

  const pay = async () => {
    setLoading(true)
    const s = await paymentGateway.createCheckout({ enrollmentId: protocol, planId: plan.id, billing: draft.billing, method })
    setSession(s)
    setLoading(false)
  }

  const finish = () => {
    leadRepository.create({
      source: 'matricula',
      stage: 'proposta',
      name: draft.name,
      phone: draft.phone,
      email: draft.email,
      interest: `Plano ${plan.name}`,
      summary: `Matrícula online ${protocol} · ${plan.name} ${draft.billing} · ${method === 'recepcao' ? 'pagar na recepção' : method}`,
    })
    removeKey('enroll-draft')
    go(4)
  }

  if (!plan) {
    return (
      <section className="container-x pt-40">
        <h1 className="display text-4xl">Nenhum plano disponível no momento</h1>
        <Button to="/" className="mt-6">
          Voltar
        </Button>
      </section>
    )
  }

  return (
    <section className="relative min-h-screen bg-ink pb-28 pt-[96px]">
      <div className="container-x max-w-5xl">
        <Link to="/" state={{ scrollTo: 'planos' }} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-metal hover:text-bone">
          <ArrowLeft size={16} aria-hidden /> Voltar aos planos
        </Link>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <h1 className="display text-[clamp(2.6rem,6vw,4.75rem)]">Matrícula online</h1>
          <DemoTag>Demonstração — nenhuma cobrança é realizada</DemoTag>
        </div>

        <ol className="mt-10 grid grid-cols-5 gap-2" aria-label="Etapas da matrícula">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? 'step' : undefined} className="flex flex-col gap-2">
              <span className={cn('h-1 rounded-full transition-colors duration-500', i <= step ? 'bg-flare' : 'bg-line')} />
              <span className={cn('hidden text-sm sm:block', i === step ? 'font-semibold text-bone' : 'text-metal')}>
                {i + 1}. {s}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-metal sm:hidden">
          Etapa {step + 1} de 5 — {STEPS[step]}
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div
                key={step}
                custom={dir}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -40 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                {step === 0 && (
                  <div>
                    <h2 className="font-display text-3xl font-bold uppercase">Escolha do plano</h2>
                    <Segmented fluid className="mt-5" label="Periodicidade" value={draft.billing} onChange={(v) => set('billing', v)} options={billingOptions.map((b) => ({ value: b.id, label: b.label }))} />
                    <div role="radiogroup" aria-label="Planos" className="mt-6 grid gap-3">
                      {active.map((p) => {
                        const pr = priceFor(p, draft.billing, content.priceMode)
                        const on = p.id === draft.planId
                        return (
                          <button
                            key={p.id}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => set('planId', p.id)}
                            className={cn('flex items-center gap-4 rounded-[6px] border p-5 text-left transition-colors', on ? 'border-flare bg-flare/5' : 'border-line hover:border-metal')}
                          >
                            <span className={cn('grid size-6 shrink-0 place-items-center rounded-full border-2', on ? 'border-flare bg-flare' : 'border-metal')}>{on && <CheckIcon size={14} className="text-ink" strokeWidth={3} aria-hidden />}</span>
                            <span className="flex-1">
                              <span className="block font-display text-2xl font-bold uppercase">{p.name}</span>
                              <span className="block text-sm text-bone/70">{p.summary}</span>
                            </span>
                            <span className="text-right font-display text-xl font-bold">{pr ? `${money(pr.monthly)}/mês` : 'Consultar'}</span>
                          </button>
                        )
                      })}
                    </div>
                    <div className="mt-8 flex justify-end">
                      <Button onClick={() => go(1)}>Continuar</Button>
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <form
                    noValidate
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (validateData()) go(2)
                    }}
                  >
                    <h2 className="font-display text-3xl font-bold uppercase">Seus dados</h2>
                    <p className="mt-2 text-sm text-metal">Pedimos só o necessário para a recepção formalizar a matrícula. CPF e endereço são solicitados pelo gateway no pagamento real.</p>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      <Field className="sm:col-span-2" label="Nome completo" autoComplete="name" value={draft.name} onChange={(e) => set('name', e.target.value)} error={errors.name} maxLength={100} />
                      <Field label="E-mail" type="email" autoComplete="email" value={draft.email} onChange={(e) => set('email', e.target.value)} error={errors.email} maxLength={120} />
                      <Field label="WhatsApp" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(83) 98888-7777" value={draft.phone} onChange={(e) => set('phone', maskPhone(e.target.value))} error={errors.phone} />
                    </div>
                    <div className="mt-5">
                      <Check checked={draft.adult} onChange={(v) => set('adult', v)}>
                        Tenho 18 anos ou mais.
                      </Check>
                      {errors.adult && (
                        <p className="mt-2 text-sm text-flare" role="alert">
                          {errors.adult}
                        </p>
                      )}
                    </div>
                    <div className="mt-8 flex justify-between gap-3">
                      <Button variant="ghost" onClick={() => go(0)}>
                        Voltar
                      </Button>
                      <Button type="submit">Revisar</Button>
                    </div>
                  </form>
                )}

                {step === 2 && (
                  <div>
                    <h2 className="font-display text-3xl font-bold uppercase">Revisão da contratação</h2>
                    <dl className="mt-6 divide-y divide-line rounded-[6px] border border-line">
                      {[
                        ['Plano', `${plan.name} — ${billingOptions.find((b) => b.id === draft.billing)?.label}`],
                        ['Valor', price ? `${money(price.monthly)}/mês${price.months > 1 ? ` (${money(price.total)} no período)` : ''}` : 'Consultar valor com a recepção'],
                        ['Nome', draft.name],
                        ['E-mail', draft.email],
                        ['WhatsApp', draft.phone],
                      ].map(([k, v]) => (
                        <div key={k} className="flex flex-wrap justify-between gap-2 px-5 py-4">
                          <dt className="text-metal">{k}</dt>
                          <dd className="font-semibold">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-6 rounded-[6px] border border-warn/30 bg-warn/5 p-5 text-sm text-bone/85">
                      <p className="font-semibold text-warn">Condições de contratação (demonstrativas)</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5">
                        {plan.conditions.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                        <li>Na versão final, fidelidade, reajuste e cancelamento aparecem aqui antes do pagamento.</li>
                      </ul>
                    </div>
                    <div className="mt-5">
                      <Check checked={draft.accept} onChange={(v) => set('accept', v)}>
                        Li e concordo com as condições acima e com a{' '}
                        <Link to="/privacidade" className="text-flare underline underline-offset-2">
                          política de privacidade
                        </Link>
                        .
                      </Check>
                    </div>
                    <div className="mt-8 flex justify-between gap-3">
                      <Button variant="ghost" onClick={() => go(1)}>
                        Editar dados
                      </Button>
                      <Button disabled={!draft.accept} onClick={() => go(3)}>
                        Ir para pagamento
                      </Button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <h2 className="font-display text-3xl font-bold uppercase">Pagamento</h2>
                    <p className="mt-2 text-sm text-metal">Ambiente de demonstração: nenhum dado de pagamento é solicitado e nenhuma cobrança é gerada.</p>
                    <div role="radiogroup" aria-label="Forma de pagamento" className="mt-6 grid gap-3 sm:grid-cols-3">
                      {(
                        [
                          { id: 'pix', label: 'Pix', icon: QrCode },
                          { id: 'cartao', label: 'Cartão', icon: CreditCard },
                          { id: 'recepcao', label: 'Na recepção', icon: Store },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          role="radio"
                          aria-checked={method === m.id}
                          onClick={() => {
                            setMethod(m.id)
                            setSession(null)
                          }}
                          className={cn('flex min-h-16 items-center gap-3 rounded-[6px] border px-4 font-semibold transition-colors', method === m.id ? 'border-flare bg-flare/5' : 'border-line hover:border-metal')}
                        >
                          <m.icon size={20} aria-hidden /> {m.label}
                        </button>
                      ))}
                    </div>

                    <div className="mt-6 rounded-[6px] border border-line bg-graphite p-6">
                      {method === 'recepcao' ? (
                        <p className="text-bone/85">A solicitação fica registrada e o pagamento é feito na recepção, no primeiro dia de treino.</p>
                      ) : !session ? (
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <p className="max-w-md text-bone/85">
                            {method === 'pix'
                              ? 'Geramos um QR Code Pix pelo gateway. A matrícula é confirmada automaticamente quando o pagamento cai.'
                              : 'Você seria levado ao checkout seguro do gateway (Mercado Pago ou Asaas). Os dados do cartão não passam pelo site da academia.'}
                          </p>
                          <Button onClick={pay} disabled={loading}>
                            {loading && <Loader2 size={18} className="animate-spin" aria-hidden />}
                            {method === 'pix' ? 'Gerar Pix de demonstração' : 'Simular checkout'}
                          </Button>
                        </div>
                      ) : method === 'pix' ? (
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                          <FakeQr seed={session.id} />
                          <div className="min-w-0 flex-1">
                            <DemoTag>QR demonstrativo — não pague</DemoTag>
                            <p className="mt-3 text-sm text-metal">Pix copia e cola</p>
                            <div className="mt-1 flex items-center gap-2">
                              <code className="min-w-0 flex-1 truncate rounded-[3px] bg-ink px-3 py-2 text-sm">{session.pixCode}</code>
                              <button type="button" onClick={() => navigator.clipboard?.writeText(session.pixCode ?? '').catch(() => {})} className="grid size-10 shrink-0 place-items-center rounded-[3px] border border-line hover:border-bone" aria-label="Copiar código">
                                <Copy size={16} aria-hidden />
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-bone/85">
                          <DemoTag>Checkout simulado</DemoTag>
                          <span className="mt-3 block">No ambiente real, o pagamento seria concluído na página segura do gateway e confirmado por webhook.</span>
                        </p>
                      )}
                    </div>
                    <div className="mt-8 flex justify-between gap-3">
                      <Button variant="ghost" onClick={() => go(2)}>
                        Voltar
                      </Button>
                      <Button disabled={method !== 'recepcao' && !session} onClick={finish}>
                        Concluir solicitação
                      </Button>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div role="status">
                    <CheckCircle2 size={52} className="text-ok" aria-hidden />
                    <h2 className="display mt-5 text-[clamp(2.2rem,5vw,3.6rem)]">Solicitação de matrícula enviada</h2>
                    <p className="mt-3 text-lg text-bone/85">
                      Protocolo <strong className="font-display text-2xl tracking-wider">{protocol}</strong>
                    </p>
                    <ol className="mt-6 space-y-3 text-bone/85">
                      <li>1. A recepção confere seus dados e confirma o plano.</li>
                      <li>2. Você recebe o acesso ao ProFire Hub para acompanhar a ficha de treino.</li>
                      <li>3. No primeiro dia, é só chegar e acender sua melhor versão.</li>
                    </ol>
                    <p className="mt-5 text-sm text-metal">Demonstração: nenhuma cobrança foi feita e a matrícula não foi registrada no sistema da academia.</p>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <Button href={whatsappLink(`Olá, ProFire! Iniciei minha matrícula pelo site. Protocolo ${protocol}, plano ${plan.name}.`)} target="_blank" rel="noopener noreferrer">
                        <MessageCircle size={18} aria-hidden /> Falar com a recepção
                      </Button>
                      <Button to="/hub" variant="outline">
                        Conhecer o ProFire Hub
                      </Button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {step < 4 && (
            <aside className="h-fit rounded-[6px] border border-line bg-graphite p-6 lg:sticky lg:top-28" aria-label="Resumo do pedido">
              <p className="text-sm text-metal">Resumo</p>
              <p className="mt-1 font-display text-3xl font-bold uppercase">{plan.name}</p>
              <p className="text-sm text-bone/70">{billingOptions.find((b) => b.id === draft.billing)?.label}</p>
              <div className="mt-5 border-t border-line pt-5">
                {price ? (
                  <>
                    <p className="font-display text-4xl font-bold">
                      {money(price.monthly)}
                      <span className="text-base font-normal text-metal">/mês</span>
                    </p>
                    {price.months > 1 && <p className="text-sm text-metal">{money(price.total)} no período</p>}
                    <DemoTag className="mt-3">Valor demonstrativo</DemoTag>
                  </>
                ) : (
                  <p className="font-display text-2xl font-bold">Consultar valor</p>
                )}
              </div>
              <ul className="mt-5 space-y-2 text-sm text-bone/80">
                {plan.includes.map((i) => (
                  <li key={i} className="flex gap-2">
                    <CheckIcon size={15} className="mt-0.5 shrink-0 text-flare" aria-hidden /> {i}
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </div>
    </section>
  )
}

function Finder({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width="7" height="7" fill="#080808" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#f5f5f5" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="#080808" />
    </g>
  )
}

/** Padrão visual parecido com QR, propositalmente NÃO legível. */
function FakeQr({ seed }: { seed: string }) {
  const n = 25
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const cells: [number, number][] = []
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const finder = (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7)
      if (finder) continue
      h = (h * 1103515245 + 12345) >>> 0
      if (h % 100 < 46) cells.push([x, y])
    }
  return (
    <div className="relative shrink-0 rounded-[6px] bg-bone p-3">
      <svg viewBox={`0 0 ${n} ${n}`} className="size-40" shapeRendering="crispEdges" role="img" aria-label="QR Code demonstrativo, sem validade">
        {cells.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#080808" />
        ))}
        <Finder x={0} y={0} />
        <Finder x={n - 7} y={0} />
        <Finder x={0} y={n - 7} />
      </svg>
      <span className="absolute inset-0 grid place-items-center">
        <span className="-rotate-12 rounded-[3px] bg-ember px-2 py-1 font-display text-sm font-bold uppercase text-bone">Demo</span>
      </span>
    </div>
  )
}
