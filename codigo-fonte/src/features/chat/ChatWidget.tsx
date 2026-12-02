import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp, MessageCircle, X } from 'lucide-react'
import { useChat } from './ChatContext'
import { FlameMark } from '../../components/brand/Logo'
import { activeChatEngine } from '../../services/chat/llmEngine'
import type { BotReply, ChatAction, ChatMemory } from '../../services/chat/types'
import { useContent, useHours, useModalities, usePlans } from '../../services/siteData'
import { academy, whatsappLink } from '../../config/academy'
import { leadRepository } from '../../services/leads/leads'
import { useGoToSection, usePrefersReducedMotion } from '../../hooks'
import { cn } from '../../lib/format'

interface Msg {
  id: number
  from: 'bot' | 'user'
  text: string
  actions?: ChatAction[]
}

const GREETING: Msg = {
  id: 0,
  from: 'bot',
  text: 'Oi! Eu sou o FIRE ASSIST, assistente virtual da ProFire. Pergunte sobre horários, modalidades, planos, matrícula ou aula experimental.',
  actions: [
    { kind: 'reply', label: 'Abre no domingo?', text: 'A academia abre no domingo?' },
    { kind: 'reply', label: 'Nunca treinei', text: 'Nunca treinei. Posso começar?' },
    { kind: 'reply', label: 'Planos', text: 'Quais são os planos?' },
    { kind: 'reply', label: 'Modalidades', text: 'Quais modalidades vocês têm?' },
  ],
}

export function ChatWidget() {
  const chat = useChat()
  const [hours] = useHours()
  const [modalities] = useModalities()
  const [plans] = usePlans()
  const [content] = useContent()
  const [msgs, setMsgs] = useState<Msg[]>([GREETING])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const memory = useRef<ChatMemory>({ misses: 0 })
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const navigate = useNavigate()
  const go = useGoToSection()
  const { pathname } = useLocation()
  const reduce = usePrefersReducedMotion()
  const internal = pathname.startsWith('/hub') || pathname.startsWith('/admin')

  // Botão flutuante discreto: na home só aparece depois do hero; o rótulo recolhe após alguns segundos
  const [pastHero, setPastHero] = useState(pathname !== '/')
  const [labelled, setLabelled] = useState(true)
  const [hover, setHover] = useState(false)
  useEffect(() => {
    if (pathname !== '/') {
      setPastHero(true)
      return
    }
    const on = () => setPastHero(window.scrollY > window.innerHeight * 0.7)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [pathname])
  useEffect(() => {
    if (!pastHero) return
    const t = setTimeout(() => setLabelled(false), 6000)
    return () => clearTimeout(t)
  }, [pastHero])

  // Nunca cobrir botões: se houver um elemento interativo sob o botão, ele recolhe para a borda
  const fabWrap = useRef<HTMLDivElement>(null)
  const [dodge, setDodge] = useState(false)
  useEffect(() => {
    if (!pastHero || chat.open) return
    let raf = 0
    const check = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const w = fabWrap.current
        if (!w || !w.offsetParent) return
        const r = w.getBoundingClientRect()
        const pts = [
          [r.left + 6, r.top + 6],
          [r.right - 6, r.top + 6],
          [r.left + 6, r.bottom - 6],
          [r.right - 6, r.bottom - 6],
          [r.left + r.width / 2, r.top + r.height / 2],
        ]
        w.style.visibility = 'hidden'
        const hit = pts.some(([x, y]) => !!document.elementFromPoint(x, y)?.closest('button, a, input, select, textarea, label, [role="button"], [role="radio"]'))
        w.style.visibility = ''
        setDodge(hit)
      })
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [pastHero, chat.open])

  const send = async (text: string) => {
    const t = text.trim()
    if (!t || typing) return
    setMsgs((m) => [...m, { id: Date.now(), from: 'user', text: t }])
    setInput('')
    setTyping(true)
    let reply: BotReply
    try {
      reply = await activeChatEngine.reply(t, { now: new Date(), timeZone: academy.timezone, hours, modalities, plans, priceMode: content.priceMode }, memory.current)
    } catch {
      reply = { intent: 'erro', text: 'Tive um problema para responder agora. Você pode falar direto com a recepção.', actions: [{ kind: 'whatsapp', label: 'Falar com a recepção' }], handoff: true }
    }
    memory.current = { lastIntent: reply.intent === 'fallback' ? memory.current.lastIntent : reply.intent, misses: reply.intent === 'fallback' ? memory.current.misses + 1 : 0 }
    setTyping(false)
    setMsgs((m) => [...m, { id: Date.now() + 1, from: 'bot', text: reply.text, actions: reply.actions }])
  }

  // pergunta enviada por outro componente
  useEffect(() => {
    if (chat.open) {
      const p = chat.consumePending()
      if (p) send(p)
    }
  }, [chat.open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  }, [msgs, typing, reduce])

  useEffect(() => {
    if (!chat.open) return
    opener.current = document.activeElement as HTMLElement
    const t = setTimeout(() => inputRef.current?.focus(), 80)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && chat.setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      opener.current?.focus?.()
    }
  }, [chat.open]) // eslint-disable-line react-hooks/exhaustive-deps

  const runAction = (a: ChatAction) => {
    const small = window.matchMedia('(max-width: 1023px)').matches
    switch (a.kind) {
      case 'reply':
        send(a.text)
        break
      case 'route':
        navigate(a.to)
        if (small) chat.setOpen(false)
        break
      case 'section':
        go(a.id)
        if (small) chat.setOpen(false)
        break
      default:
        break
    }
  }

  const lastQuestion = () => msgs.filter((m) => m.from === 'user').slice(-1)[0]?.text
  const waDefault = () => {
    const last = lastQuestion()
    return last ? `Olá, ProFire! Vim pelo assistente do site. Minha dúvida: ${last}` : 'Olá, ProFire! Vim pelo assistente do site.'
  }
  const recordHandoff = () => {
    const last = lastQuestion()
    leadRepository.create({ source: 'chat', name: 'Visitante do site', summary: last ? `Perguntou: “${last.slice(0, 80)}”` : 'Pediu atendimento humano' })
  }

  return (
    <>
      {!internal && (
        <AnimatePresence>
          {!chat.open && pastHero && (
            <div ref={fabWrap} className="fixed bottom-6 right-6 z-40 hidden size-14 lg:block">
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, x: dodge && !hover ? '62%' : '0%' }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => chat.setOpen(true)}
              onMouseEnter={() => setHover(true)}
              onMouseLeave={() => setHover(false)}
              onFocus={() => setHover(true)}
              onBlur={() => setHover(false)}
              aria-haspopup="dialog"
              aria-label="Abrir FIRE ASSIST, assistente virtual"
              className="absolute bottom-0 right-0 flex h-14 items-center gap-2.5 overflow-hidden rounded-full border border-line bg-carbon/90 px-[15px] text-sm font-semibold text-bone shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md transition-colors hover:border-ember/60"
            >
              <FlameMark className="h-6 w-auto shrink-0" idPrefix="fab" />
              <motion.span
                initial={false}
                animate={{ width: (labelled && !dodge) || hover ? 'auto' : 0, opacity: (labelled && !dodge) || hover ? 1 : 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="whitespace-nowrap pr-1"
                aria-hidden
              >
                FIRE ASSIST
              </motion.span>
            </motion.button>
            </div>
          )}
        </AnimatePresence>
      )}

      <AnimatePresence>
        {chat.open && (
          <motion.div
            role="dialog"
            aria-modal="false"
            aria-label="FIRE ASSIST — assistente virtual"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 top-[env(safe-area-inset-top)] z-[60] flex origin-bottom-right flex-col overflow-hidden border-line bg-ink shadow-[0_40px_120px_-30px_rgba(0,0,0,1)] sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(640px,calc(100dvh-48px))] sm:w-[400px] sm:rounded-[12px] sm:border"
          >
            <header className="relative flex items-center gap-3 border-b border-line bg-graphite px-4 py-3">
              <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ember to-transparent" />
              <span className="grid size-10 place-items-center rounded-full bg-ink">
                <FlameMark className="h-6 w-auto" idPrefix="chat-h" />
              </span>
              <div className="flex-1">
                <p className="font-display text-lg font-bold uppercase leading-tight tracking-wide">Fire Assist</p>
                <p className="text-xs text-metal">Assistente virtual — respostas automáticas</p>
              </div>
              <a
                href={whatsappLink('Olá, ProFire! Vim pelo assistente do site.')}
                target="_blank"
                rel="noopener noreferrer"
                className="grid size-10 place-items-center rounded-full text-bone/80 hover:bg-bone/5 hover:text-bone"
                aria-label="Falar com uma pessoa no WhatsApp"
                title="Falar com uma pessoa"
              >
                <MessageCircle size={19} aria-hidden />
              </a>
              <button type="button" onClick={() => chat.setOpen(false)} className="grid size-10 place-items-center rounded-full text-bone/80 hover:bg-bone/5 hover:text-bone" aria-label="Fechar assistente">
                <X size={20} aria-hidden />
              </button>
            </header>

            <div ref={listRef} role="log" aria-live="polite" aria-relevant="additions" className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
              {msgs.map((m, i) => (
                <div key={m.id} className={cn('flex flex-col', m.from === 'user' ? 'items-end' : 'items-start')}>
                  <p
                    className={cn(
                      'max-w-[85%] whitespace-pre-line rounded-[14px] px-4 py-2.5 text-[0.95rem] leading-relaxed',
                      m.from === 'user' ? 'rounded-br-[4px] bg-ember-deep text-bone' : 'rounded-bl-[4px] border border-line bg-graphite text-bone/95',
                    )}
                  >
                    <span className="sr-only">{m.from === 'user' ? 'Você: ' : 'Assistente: '}</span>
                    {m.text}
                  </p>
                  {m.from === 'bot' && m.actions && i === msgs.length - 1 && !typing && (
                    <div className="mt-2 flex max-w-full flex-wrap gap-2">
                      {m.actions.map((a) => {
                        const cls = cn(
                          'inline-flex min-h-10 items-center rounded-full border px-3.5 text-sm font-semibold transition-colors',
                          a.kind === 'whatsapp' ? 'border-ok/40 text-ok hover:bg-ok/10' : 'border-line text-bone/85 hover:border-flare hover:text-bone',
                        )
                        // links externos como <a> de verdade (funcionam em qualquer navegador e em pré-visualizações)
                        if (a.kind === 'whatsapp' || a.kind === 'link') {
                          const href = a.kind === 'link' ? a.href : whatsappLink(a.message ?? waDefault())
                          return (
                            <a key={a.label} href={href} target="_blank" rel="noopener noreferrer" className={cls} onClick={() => a.kind === 'whatsapp' && recordHandoff()}>
                              {a.label}
                            </a>
                          )
                        }
                        return (
                          <button key={a.label} type="button" onClick={() => runAction(a)} className={cls}>
                            {a.label}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              ))}
              {typing && (
                <div className="flex items-center gap-1.5 px-1" aria-label="Assistente digitando">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="size-2 rounded-full bg-metal" style={{ animation: `ember-pulse 1s ${d * 0.15}s ease-in-out infinite` }} />
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                send(input)
              }}
              className="flex items-center gap-2 border-t border-line bg-graphite p-3 pb-[calc(env(safe-area-inset-bottom)+12px)] sm:pb-3"
            >
              <label htmlFor="chat-input" className="sr-only">
                Sua mensagem
              </label>
              <input
                id="chat-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, 400))}
                placeholder="Digite sua pergunta…"
                autoComplete="off"
                className="min-h-12 flex-1 rounded-full border border-line bg-ink px-4 text-bone placeholder:text-metal focus:border-flare focus:outline-none"
              />
              <button type="submit" disabled={!input.trim() || typing} aria-label="Enviar" className="grid size-12 shrink-0 place-items-center rounded-full bg-ember-deep text-bone transition-opacity disabled:opacity-40">
                <ArrowUp size={20} aria-hidden />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
