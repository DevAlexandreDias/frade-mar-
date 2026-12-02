import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, MessageCircle, RotateCcw } from 'lucide-react'
import { questions, recommend, whatsappSummary, type MatchAnswers } from '../lib/promatch'
import { useModalities, usePlans } from '../services/siteData'
import { leadRepository } from '../services/leads/leads'
import { whatsappLink } from '../config/academy'
import { Button } from '../components/ui/Button'
import { Check } from '../components/ui/primitives'
import { ModalityIcon } from '../components/ui/ModalityIcon'
import { usePrefersReducedMotion } from '../hooks'
import { cn } from '../lib/format'

export function ProMatch() {
  const [modalities] = useModalities()
  const [plans] = usePlans()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Partial<MatchAnswers>>({})
  const [consent, setConsent] = useState(false)
  const reduce = usePrefersReducedMotion()
  const done = step >= questions.length
  const result = useMemo(() => (done ? recommend(answers as MatchAnswers, modalities, plans) : null), [done, answers, modalities, plans])

  const choose = (value: string) => {
    const q = questions[step]
    setAnswers((a) => ({ ...a, [q.key]: value }))
    setTimeout(() => setStep((s) => s + 1), reduce ? 0 : 180)
  }
  const restart = () => {
    setAnswers({})
    setConsent(false)
    setStep(0)
  }

  const progress = Math.min(step, questions.length) / questions.length

  return (
    <section id="pro-match" aria-labelledby="promatch-title" className="brushed relative overflow-hidden bg-graphite py-24 md:py-36">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-1/3 size-[42rem] rounded-full" style={{ background: 'radial-gradient(closest-side, rgba(229,34,34,0.16), transparent 65%)' }} />
      <div className="container-x relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="promatch-title" className="display-italic text-[length:var(--text-mega)]">
            Pro Match
          </h2>
          <p className="mt-6 max-w-[38ch] text-xl text-bone/85">Responda cinco perguntas rápidas e descubra as experiências da ProFire que combinam com você.</p>
          <p className="mt-4 max-w-[46ch] text-sm text-metal">
            As sugestões seguem regras simples de compatibilidade entre seu objetivo, rotina e preferência. Não são prescrição de treino nem promessa de resultado — a equipe da academia orienta o restante.
          </p>
          <div className="mt-10" aria-hidden={done}>
            <div className="h-1 w-full max-w-sm overflow-hidden rounded-full bg-line">
              <motion.div className="h-full bg-gradient-to-r from-ember to-flare" animate={{ width: `${progress * 100}%` }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} />
            </div>
            <p className="mt-3 text-sm text-metal" aria-live="polite">
              {done ? 'Pronto! Veja suas sugestões.' : `Pergunta ${step + 1} de ${questions.length}`}
            </p>
          </div>
        </div>

        <div className="min-h-[30rem]">
          <AnimatePresence mode="wait" initial={false}>
            {!done ? (
              <motion.fieldset
                key={step}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -40 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <legend className="display text-[clamp(2rem,4vw,3.4rem)]">{questions[step].title}</legend>
                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  {questions[step].options.map((o) => {
                    const selected = answers[questions[step].key] === o.value
                    return (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => choose(o.value)}
                        aria-pressed={selected}
                        className={cn(
                          'group flex min-h-[4.5rem] flex-col justify-center rounded-[4px] border px-5 py-4 text-left transition-[border-color,background-color,transform] duration-200 active:scale-[0.99]',
                          selected ? 'border-flare bg-flare/10' : 'border-line bg-ink/50 hover:border-bone/50 hover:bg-ink',
                        )}
                      >
                        <span className="text-lg font-semibold text-bone">{o.label}</span>
                        {o.detail && <span className="text-sm text-metal">{o.detail}</span>}
                      </button>
                    )
                  })}
                </div>
                {step > 0 && (
                  <button type="button" onClick={() => setStep((s) => s - 1)} className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-metal hover:text-bone">
                    <ArrowLeft size={16} aria-hidden /> Voltar
                  </button>
                )}
              </motion.fieldset>
            ) : (
              result && (
                <motion.div key="result" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                  <h3 className="display text-[clamp(2rem,4vw,3.4rem)]">Sua combinação</h3>
                  {result.picks.length ? (
                    <ol className="mt-6 space-y-3">
                      {result.picks.map((p, i) => (
                        <motion.li
                          key={p.modality.slug}
                          initial={{ opacity: 0, x: 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 + i * 0.12, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                          className="relative overflow-hidden rounded-[4px] border border-line bg-ink/60 p-5"
                        >
                          <span aria-hidden className="absolute inset-y-0 left-0 w-1" style={{ background: p.modality.hue }} />
                          <div className="flex items-start gap-4">
                            <span className="mt-1" style={{ color: p.modality.hue }}>
                              <ModalityIcon icon={p.modality.icon} size={22} />
                            </span>
                            <div className="flex-1">
                              <p className="font-display text-2xl font-bold uppercase">
                                {i === 0 && <span className="sr-only">Melhor combinação: </span>}
                                {p.modality.name}
                              </p>
                              <ul className="mt-1 space-y-0.5 text-sm text-bone/75">
                                {p.reasons.slice(0, 2).map((r) => (
                                  <li key={r}>{r}</li>
                                ))}
                              </ul>
                            </div>
                            {i === 0 && <span className="rounded-full bg-flare px-2.5 py-0.5 text-xs font-bold text-ink">Mais compatível</span>}
                          </div>
                        </motion.li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-6 text-bone/80">Nenhuma modalidade cadastrada combina com todas as respostas. A recepção pode sugerir alternativas.</p>
                  )}

                  {result.plan && (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-line py-5">
                      <div>
                        <p className="text-sm text-metal">Plano sugerido</p>
                        <p className="font-display text-3xl font-bold uppercase">{result.plan.name}</p>
                        <p className="text-sm text-bone/75">{result.planReason}</p>
                      </div>
                      <Button to={`/matricula?plano=${result.plan.id}`} variant="outline" size="sm">
                        Ver plano
                      </Button>
                    </div>
                  )}

                  <div className="mt-6 space-y-4">
                    <Check checked={consent} onChange={setConsent}>
                      Autorizo enviar um resumo das minhas respostas para a recepção da ProFire pelo WhatsApp.
                    </Check>
                    {consent && (
                      <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-[4px] border border-line bg-ink/70 p-4 font-sans text-sm text-bone/80">
                        {whatsappSummary(answers as MatchAnswers, result)}
                      </pre>
                    )}
                    <div className="flex flex-wrap gap-3">
                      <Button
                        href={consent ? whatsappLink(whatsappSummary(answers as MatchAnswers, result)) : whatsappLink('Olá, ProFire! Gostaria de mais informações.')}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          if (consent)
                            leadRepository.create({
                              source: 'pro-match',
                              name: 'Visitante do site',
                              interest: result.picks[0]?.modality.name ?? result.plan?.name,
                              summary: whatsappSummary(answers as MatchAnswers, result).split('\n').slice(2, 5).join(' · '),
                            })
                        }}
                      >
                        <MessageCircle size={18} aria-hidden /> Conversar com a recepção
                      </Button>
                      <Button
                        variant="outline"
                        to="/"
                        state={{ scrollTo: 'aula-experimental', modality: result.picks.find((p) => p.modality.kind !== 'servico')?.modality.slug }}
                      >
                        Agendar aula experimental
                      </Button>
                    </div>
                    <button type="button" onClick={restart} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-metal hover:text-bone">
                      <RotateCcw size={15} aria-hidden /> Refazer o PRO MATCH
                    </button>
                  </div>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
