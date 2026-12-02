import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check as CheckIcon, ChevronDown, Minus } from 'lucide-react'
import { billingOptions } from '../config/demo/plans'
import { useContent, useModalities, usePlans } from '../services/siteData'
import { money } from '../lib/format'
import { whatsappLink } from '../config/academy'
import type { Billing, Plan } from '../types'
import { Button } from '../components/ui/Button'
import { DemoTag, Segmented } from '../components/ui/primitives'
import { cn } from '../lib/format'

export function priceFor(plan: Plan, billing: Billing, mode: 'demo' | 'consult') {
  const cents = plan.prices[billing]
  if (mode === 'consult' || cents == null) return null
  const months = billingOptions.find((b) => b.id === billing)!.months
  return { monthly: cents, total: cents * months, months }
}

export function Plans() {
  const [plans] = usePlans()
  const [modalities] = useModalities()
  const [content] = useContent()
  const [billing, setBilling] = useState<Billing>('mensal')
  const [compare, setCompare] = useState(false)
  const active = plans.filter((p) => p.active)
  const demo = content.priceMode === 'demo' && active.some((p) => p.demo)
  const available = billingOptions.filter((b) => active.some((p) => b.id in p.prices))

  return (
    <section id="planos" aria-labelledby="planos-title" className="relative bg-ink py-24 md:py-36">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <h2 id="planos-title" className="display text-[length:var(--text-mega)]">
              Planos
            </h2>
            <p className="mt-4 max-w-[44ch] text-lg text-bone/80">Escolha o ritmo. A matrícula começa aqui pelo site e a recepção finaliza com você.</p>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            {demo && <DemoTag>Valores demonstrativos — não é a tabela oficial</DemoTag>}
            <Segmented fluid label="Periodicidade" value={billing} onChange={setBilling} options={available.map((b) => ({ value: b.id, label: b.label }))} />
          </div>
        </div>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line lg:grid-cols-3">
          {active.map((p) => {
            const price = priceFor(p, billing, content.priceMode)
            return (
              <li key={p.id} className={cn('relative flex flex-col p-7 md:p-9', p.featured ? 'bg-carbon' : 'bg-graphite')}>
                {p.featured && (
                  <>
                    <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-ember to-flare" />
                    <span className="absolute right-6 top-7 rounded-full bg-flare px-3 py-1 text-xs font-bold text-ink">Recomendado</span>
                  </>
                )}
                <h3 className="display-italic text-[2.75rem]">{p.name}</h3>
                <p className="mt-2 min-h-[3rem] text-bone/75">{p.summary}</p>

                <div className="mt-8 min-h-[6.5rem]" aria-live="polite">
                  {price ? (
                    <>
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.p
                          key={`${p.id}-${billing}`}
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -20, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          className="flex items-baseline gap-1"
                        >
                          <span className="font-display text-[3.6rem] font-bold leading-none">{money(price.monthly)}</span>
                          <span className="text-metal">/mês</span>
                        </motion.p>
                      </AnimatePresence>
                      <p className="mt-2 text-sm text-metal">
                        {price.months > 1 ? `${money(price.total)} no período de ${price.months} meses` : 'Cobrança mensal'}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-display text-[2.6rem] font-bold leading-none">Consultar valor</p>
                      <p className="mt-2 text-sm text-metal">A recepção informa a tabela atual.</p>
                    </>
                  )}
                </div>

                <ul className="mt-6 flex-1 space-y-3">
                  {p.includes.map((inc) => (
                    <li key={inc} className="flex gap-3 text-bone/90">
                      <CheckIcon size={18} className="mt-0.5 shrink-0 text-flare" aria-hidden /> {inc}
                    </li>
                  ))}
                </ul>

                <div className="mt-9 flex flex-col gap-2">
                  <Button to={`/matricula?plano=${p.id}&periodo=${billing}`} variant={p.featured ? 'primary' : 'light'}>
                    Escolher {p.name}
                  </Button>
                  <Button
                    href={whatsappLink(`Olá! Tenho interesse no plano ${p.name} (${billing}) da ProFire.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="ghost"
                    size="sm"
                  >
                    Solicitar atendimento
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2">
          <button type="button" aria-expanded={compare} onClick={() => setCompare((c) => !c)} className="inline-flex min-h-11 items-center gap-2 font-semibold text-bone hover:text-flare">
            Comparar benefícios <ChevronDown size={18} className={cn('transition-transform', compare && 'rotate-180')} aria-hidden />
          </button>
          <details className="group">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold text-bone hover:text-flare">
              Condições de contratação <ChevronDown size={18} className="transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <ul className="mt-2 max-w-2xl list-disc space-y-1 pl-5 text-sm text-metal">
              <li>Esta é uma demonstração: os valores, a fidelidade e as regras de cancelamento serão definidos pela ProFire.</li>
              <li>Na versão final, as condições aparecem aqui antes do pagamento, de forma clara e conforme o Código de Defesa do Consumidor.</li>
              <li>O pagamento será processado por um gateway seguro (Mercado Pago, Asaas ou o sistema atual da academia).</li>
            </ul>
          </details>
        </div>

        <AnimatePresence>
          {compare && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-6 overflow-x-auto rounded-[6px] border border-line">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <caption className="sr-only">Comparação de benefícios entre planos</caption>
                  <thead className="bg-carbon">
                    <tr>
                      <th scope="col" className="p-4 font-semibold text-metal">
                        Inclui
                      </th>
                      {active.map((p) => (
                        <th key={p.id} scope="col" className="p-4 font-display text-lg font-bold uppercase">
                          {p.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modalities
                      .filter((m) => m.active)
                      .map((m) => (
                        <tr key={m.slug} className="border-t border-line">
                          <th scope="row" className="p-4 font-medium text-bone/90">
                            {m.name}
                          </th>
                          {active.map((p) => {
                            const yes = p.modalitySlugs.includes(m.slug)
                            const partial = p.id === 'pro' && m.kind === 'coletiva'
                            return (
                              <td key={p.id} className="p-4">
                                {yes ? (
                                  <span className="inline-flex items-center gap-1.5 text-bone">
                                    <CheckIcon size={16} className="text-flare" aria-hidden /> {partial ? '1 à escolha' : 'Incluso'}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 text-metal">
                                    <Minus size={16} aria-hidden /> Não incluso
                                  </span>
                                )}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
