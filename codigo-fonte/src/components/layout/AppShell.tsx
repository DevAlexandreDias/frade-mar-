import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Info, LayoutGrid, LogOut, X, type LucideIcon } from 'lucide-react'
import { Logo } from '../brand/Logo'
import { cn } from '../../lib/format'
import { usePrefersReducedMotion } from '../../hooks'

export interface ShellNavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

/** Estrutura comum ao ProFire Hub e ao Painel: barra lateral (desktop) e barra inferior (celular). */
export function AppShell({
  area,
  nav,
  primaryMobile,
  topRight,
  banner,
  onSignOut,
  children,
}: {
  area: string
  nav: ShellNavItem[]
  primaryMobile: number
  topRight?: ReactNode
  banner: string
  onSignOut: () => void
  children: ReactNode
}) {
  const [more, setMore] = useState(false)
  const { pathname } = useLocation()
  const reduce = usePrefersReducedMotion()
  useEffect(() => {
    setMore(false)
  }, [pathname])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const link = (n: ShellNavItem, compact = false) => (
    <NavLink
      key={n.to}
      to={n.to}
      end={n.end}
      className={({ isActive }) =>
        cn(
          compact
            ? 'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold'
            : 'relative flex min-h-11 items-center gap-3 rounded-[6px] px-3 text-[0.95rem] font-semibold transition-colors',
          isActive ? (compact ? 'text-flare' : 'bg-bone/[0.06] text-bone') : compact ? 'text-bone/65' : 'text-bone/65 hover:bg-bone/[0.04] hover:text-bone',
        )
      }
    >
      {({ isActive }) => (
        <>
          {!compact && isActive && <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-flare" />}
          <n.icon size={compact ? 20 : 18} aria-hidden />
          {n.label}
        </>
      )}
    </NavLink>
  )

  return (
    <div className="min-h-[100dvh] bg-ink lg:grid lg:grid-cols-[248px_1fr]">
      <a href="#app-conteudo" className="skip-link" onClick={(e) => (e.preventDefault(), document.getElementById('app-conteudo')?.focus())}>
        Pular para o conteúdo
      </a>
      <aside className="sticky top-0 hidden h-[100dvh] flex-col border-r border-line bg-graphite px-4 py-6 lg:flex">
        <Link to="/" className="flex items-baseline gap-2 px-2 text-[14px]" aria-label="Voltar ao site da ProFire">
          <Logo />
          <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-flare">{area}</span>
        </Link>
        <nav aria-label={area} className="mt-10 flex flex-1 flex-col gap-1">
          {nav.map((n) => link(n))}
        </nav>
        <button type="button" onClick={onSignOut} className="flex min-h-11 items-center gap-3 rounded-[6px] px-3 text-sm font-semibold text-metal hover:bg-bone/[0.04] hover:text-bone">
          <LogOut size={18} aria-hidden /> Sair da demonstração
        </button>
      </aside>

      <div className="min-w-0">
        <div className="flex items-center gap-2 border-b border-warn/20 bg-warn/[0.06] px-4 py-2 text-xs font-semibold text-warn md:px-8">
          <Info size={14} aria-hidden className="shrink-0" /> {banner}
        </div>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-ink/85 px-4 backdrop-blur-md md:px-8">
          <Link to="/" className="flex items-baseline gap-2 text-[13px] lg:hidden" aria-label="Voltar ao site da ProFire">
            <Logo />
            <span className="font-display text-xs font-bold uppercase tracking-[0.2em] text-flare">{area}</span>
          </Link>
          <span className="hidden lg:block" />
          <div className="flex items-center gap-2">{topRight}</div>
        </header>
        <AnimatePresence mode="wait" initial={false}>
          <motion.main
            key={pathname}
            id="app-conteudo"
            tabIndex={-1}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="px-4 pb-32 pt-6 outline-none md:px-8 md:pt-8 lg:pb-16"
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>

      {/* barra inferior (celular) */}
      <nav aria-label={`${area} — atalhos`} className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-ink/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        {nav.slice(0, primaryMobile).map((n) => link(n, true))}
        <button type="button" onClick={() => setMore(true)} aria-haspopup="dialog" className="flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold text-bone/65">
          <LayoutGrid size={20} aria-hidden /> Mais
        </button>
      </nav>

      <AnimatePresence>
        {more && (
          <motion.div className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMore(false)}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Mais opções"
              className="absolute inset-x-0 bottom-0 rounded-t-[16px] border-t border-line bg-graphite p-4 pb-[calc(env(safe-area-inset-bottom)+16px)]"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="font-display text-lg font-bold uppercase">{area}</p>
                <button type="button" onClick={() => setMore(false)} className="grid size-11 place-items-center rounded-full hover:bg-bone/5" aria-label="Fechar">
                  <X size={20} aria-hidden />
                </button>
              </div>
              <div className="grid gap-1">{nav.map((n) => link(n))}</div>
              <button type="button" onClick={onSignOut} className="mt-2 flex min-h-11 w-full items-center gap-3 rounded-[6px] px-3 text-sm font-semibold text-metal">
                <LogOut size={18} aria-hidden /> Sair da demonstração
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Tela de entrada das áreas demonstrativas — deixa claro que não há autenticação real. */
export function DemoGate({ title, lead, bullets, onEnter, note }: { title: string; lead: string; bullets: string[]; onEnter: () => void; note: string }) {
  return (
    <div className="brushed grid min-h-[100dvh] place-items-center bg-ink px-5 py-16">
      <div aria-hidden className="pointer-events-none fixed inset-0" style={{ background: 'radial-gradient(50% 40% at 50% 100%, rgba(229,34,34,0.2), transparent 70%)' }} />
      <main className="relative w-full max-w-lg">
        <Link to="/" className="text-[15px]" aria-label="Voltar ao site">
          <Logo />
        </Link>
        <h1 className="display mt-10 text-[clamp(2.6rem,9vw,4.2rem)]">{title}</h1>
        <p className="mt-4 text-lg text-bone/80">{lead}</p>
        <ul className="mt-6 space-y-2 text-bone/75">
          {bullets.map((b) => (
            <li key={b} className="flex gap-2">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-flare" aria-hidden /> {b}
            </li>
          ))}
        </ul>
        <div className="mt-8 rounded-[6px] border border-warn/30 bg-warn/[0.06] p-4 text-sm text-bone/85">
          <p className="flex items-center gap-2 font-semibold text-warn">
            <Info size={16} aria-hidden /> Acesso de demonstração
          </p>
          <p className="mt-1">{note}</p>
        </div>
        <button
          type="button"
          onClick={onEnter}
          className="mt-8 inline-flex min-h-14 w-full items-center justify-center rounded-[3px] bg-ember-deep font-display text-[1.2rem] font-bold uppercase tracking-[0.06em] text-bone shadow-[0_10px_40px_-12px_rgba(229,34,34,0.7)]"
        >
          Entrar na demonstração
        </button>
        <Link to="/" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-metal hover:text-bone">
          Voltar ao site
        </Link>
      </main>
    </div>
  )
}
