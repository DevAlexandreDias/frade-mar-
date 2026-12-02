import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { AtSign, CalendarCheck, Clock3, MapPin, Menu, MessageCircle, Sparkles, X } from 'lucide-react'
import { Logo } from '../brand/Logo'
import { Button } from '../ui/Button'
import { StatusDot } from '../ui/primitives'
import { academy, whatsappLink } from '../../config/academy'
import { useGoToSection, useNow, usePrefersReducedMotion } from '../../hooks'
import { useChat } from '../../features/chat/ChatContext'
import { useContent, useHours } from '../../services/siteData'
import { getOpenStatus, groupedSchedule } from '../../lib/hours'
import { cn } from '../../lib/format'

const NAV = [
  { id: 'academia', label: 'A academia' },
  { id: 'modalidades', label: 'Modalidades' },
  { id: 'pro-match', label: 'PRO MATCH' },
  { id: 'planos', label: 'Planos' },
  { id: 'horarios', label: 'Horários' },
]

export function AnnouncementBar() {
  const [content] = useContent()
  if (!content.announcement) return null
  return (
    <div className="relative z-50 bg-ember-deep px-4 py-2 text-center text-sm font-semibold text-bone" role="status">
      {content.announcement}
    </div>
  )
}

export function SiteHeader() {
  const go = useGoToSection()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [menu, setMenu] = useState(false)
  const lastY = useRef(0)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      setHidden(y > 480 && y > lastY.current + 4)
      if (y < lastY.current - 4) setHidden(false)
      lastY.current = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenu(false)
  }, [pathname])

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-out-expo)]',
          scrolled ? 'border-b border-line/70 bg-ink/80 backdrop-blur-md' : 'border-b border-transparent',
          hidden && !menu ? '-translate-y-full' : 'translate-y-0',
        )}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-6">
          <Link to="/" className="rounded-[3px] text-[15px]" aria-label="ProFire — início">
            <Logo />
          </Link>
          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => go(n.id)}
                    className="relative min-h-11 px-3 text-[0.95rem] font-semibold text-bone/75 transition-colors hover:text-bone after:absolute after:inset-x-3 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-flare after:transition-transform after:duration-300 hover:after:scale-x-100"
                  >
                    {n.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <Link to="/hub" className="min-h-11 px-3 py-2.5 text-[0.95rem] font-semibold text-bone/75 hover:text-bone">
              Área do aluno
            </Link>
            <Button size="sm" onClick={() => go('aula-experimental')}>
              Agendar aula
            </Button>
          </div>
          <button
            type="button"
            className="-mr-2 inline-flex size-12 items-center justify-center lg:hidden"
            aria-expanded={menu}
            aria-controls="menu-mobile"
            aria-label={menu ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <MobileMenu open={menu} onClose={() => setMenu(false)} onNavigate={go} />
    </>
  )
}

function MobileMenu({ open, onClose, onNavigate }: { open: boolean; onClose: () => void; onNavigate: (id: string) => void }) {
  const reduce = usePrefersReducedMotion()
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="menu-mobile"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="brushed fixed inset-0 z-30 flex flex-col bg-ink px-6 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-24 lg:hidden"
          initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
          exit={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <nav aria-label="Menu móvel" className="flex-1">
            <ul className="flex flex-col">
              {[...NAV, { id: 'aula-experimental', label: 'Aula experimental' }].map((n, i) => (
                <motion.li
                  key={n.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduce ? 0 : 0.12 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      setTimeout(() => onNavigate(n.id), 260)
                    }}
                    className="display w-full border-b border-line py-3 text-left text-[clamp(2.4rem,11vw,3.4rem)] text-bone active:text-flare"
                  >
                    {n.label}
                  </button>
                </motion.li>
              ))}
            </ul>
          </nav>
          <div className="mt-6 flex flex-col gap-3">
            <Button to="/hub" variant="outline">
              Área do aluno
            </Button>
            <a href={academy.instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-metal">
              <AtSign size={16} aria-hidden /> {academy.instagram.handle}
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Barra inferior discreta com ações comerciais (somente telas pequenas). */
export function MobileActionBar() {
  const go = useGoToSection()
  const chat = useChat()
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-1 px-2 py-2">
        <button
          type="button"
          onClick={() => go('aula-experimental')}
          className="flex min-h-12 items-center justify-center gap-2 rounded-[3px] bg-ember-deep font-display text-[1.02rem] font-bold uppercase tracking-wider text-bone"
        >
          <CalendarCheck size={18} aria-hidden /> Agendar aula
        </button>
        <a
          href={whatsappLink('Olá, ProFire! Vim pelo site e gostaria de informações.')}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 flex-col items-center justify-center text-[0.72rem] font-semibold text-bone/80"
        >
          <MessageCircle size={19} aria-hidden /> WhatsApp
        </a>
        <button
          type="button"
          onClick={() => chat.setOpen(true)}
          aria-haspopup="dialog"
          className="flex min-h-12 flex-col items-center justify-center text-[0.72rem] font-semibold text-bone/80"
        >
          <Sparkles size={19} aria-hidden /> Assistente
        </button>
      </div>
    </div>
  )
}

export function SiteFooter() {
  const [hours] = useHours()
  const now = useNow()
  const status = getOpenStatus(hours, now, academy.timezone)
  const go = useGoToSection()
  return (
    <footer className="brushed relative overflow-hidden border-t border-line bg-ink pb-28 pt-20 lg:pb-12">
      <div className="container-x">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Logo className="text-[22px]" />
            <p className="mt-5 max-w-sm text-metal">
              Academia nos {academy.neighborhood}, em {academy.city} — {academy.state}. {academy.concept}
            </p>
            <p className="mt-5 flex items-center gap-2 text-sm text-bone/85">
              <StatusDot open={status.open} /> {status.headline}. {status.detail}.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-bone">Contato</h2>
            <ul className="mt-4 space-y-3 text-bone/80">
              <li>
                <a className="inline-flex min-h-11 items-center gap-2 hover:text-bone" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={16} aria-hidden /> {academy.whatsapp.display}
                </a>
              </li>
              <li>
                <a className="inline-flex min-h-11 items-center gap-2 hover:text-bone" href={academy.instagram.url} target="_blank" rel="noopener noreferrer">
                  <AtSign size={16} aria-hidden /> {academy.instagram.handle}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={16} aria-hidden /> {academy.neighborhood}, {academy.city} — {academy.state}
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-bone">Horários</h2>
            <ul className="mt-4 space-y-2 text-bone/80">
              {groupedSchedule(hours).map((r) => (
                <li key={r.label} className="flex gap-2">
                  <Clock3 size={16} className="mt-1 shrink-0 text-metal" aria-hidden />
                  <span>
                    <span className="text-bone">{r.label}:</span> {r.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-line pt-8 text-sm text-metal md:flex-row md:items-center md:justify-between">
          <nav aria-label="Rodapé">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li><button type="button" className="min-h-11 hover:text-bone" onClick={() => go('planos')}>Planos</button></li>
              <li><Link className="inline-flex min-h-11 items-center hover:text-bone" to="/matricula">Matrícula online</Link></li>
              <li><Link className="inline-flex min-h-11 items-center hover:text-bone" to="/hub">ProFire Hub</Link></li>
              <li><Link className="inline-flex min-h-11 items-center hover:text-bone" to="/admin">Painel da academia</Link></li>
              <li><Link className="inline-flex min-h-11 items-center hover:text-bone" to="/privacidade">Privacidade</Link></li>
            </ul>
          </nav>
          <p className="max-w-md md:text-right">
            Demonstração desenvolvida pela {academy.builtBy.name}. Informações marcadas como demonstrativas não são oficiais da ProFire.
          </p>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none mt-12 select-none overflow-hidden">
        <p className="display-italic whitespace-nowrap text-center text-[22vw] leading-[0.8] text-transparent [-webkit-text-stroke:1px_rgba(154,154,154,0.18)]">Profire</p>
      </div>
    </footer>
  )
}
