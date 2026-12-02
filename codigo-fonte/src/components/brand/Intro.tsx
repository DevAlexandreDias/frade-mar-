import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { FlameMark } from './Logo'
import { introState } from '../../lib/introState'

const KEY = 'profire:intro-seen'

/**
 * Abertura cinematográfica curta (~2,4 s):
 * a marca acende com luz vermelha, uma passagem de luz percorre o logotipo e brasas sobem ao fundo.
 * - exibida uma vez por sessão; ignorada com movimento reduzido;
 * - o conteúdo já está renderizado por baixo (não atrasa o carregamento);
 * - clique, toque ou qualquer tecla pula.
 */
export function Intro() {
  const [show, setShow] = useState(() => {
    try {
      if (sessionStorage.getItem(KEY)) return false
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
      introState.playing = true
      return true
    } catch {
      return false
    }
  })
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)

  useEffect(() => {
    if (!show) return
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* ignore */
    }
    document.documentElement.style.overflow = 'hidden'
    const ctx = gsap.context(() => {
      const t = gsap.timeline({
        defaults: { ease: 'expo.out' },
        onComplete: () => setShow(false),
      })
      t.fromTo('[data-intro="glow"]', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.1 }, 0)
        .fromTo('[data-intro="mark"]', { opacity: 0, y: 18, scale: 0.86 }, { opacity: 1, y: 0, scale: 1, duration: 0.9 }, 0.1)
        .fromTo('[data-intro="word"]', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.8, ease: 'power3.inOut' }, 0.35)
        .fromTo('[data-intro="sweep"]', { xPercent: -160 }, { xPercent: 260, duration: 1, ease: 'power2.inOut' }, 0.75)
        .fromTo('[data-intro="tag"]', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6 }, 1.05)
        .to(root.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.75, ease: 'expo.inOut' }, 2.0)
      tl.current = t
    }, root)

    const skip = () => tl.current?.progress(0.82)
    window.addEventListener('keydown', skip, { once: true })

    // Brasas discretas
    const c = canvas.current
    const g = c?.getContext('2d')
    let raf = 0
    if (c && g) {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const resize = () => {
        c.width = innerWidth * dpr
        c.height = innerHeight * dpr
      }
      resize()
      const embers = Array.from({ length: 46 }, () => ({
        x: Math.random(),
        y: 0.6 + Math.random() * 0.6,
        r: 0.6 + Math.random() * 1.8,
        v: 0.0009 + Math.random() * 0.0025,
        d: (Math.random() - 0.5) * 0.0006,
        a: 0.3 + Math.random() * 0.7,
      }))
      const draw = () => {
        g.clearRect(0, 0, c.width, c.height)
        for (const e of embers) {
          e.y -= e.v
          e.x += e.d
          if (e.y < -0.05) e.y = 1.05
          const px = e.x * c.width
          const py = e.y * c.height
          const grd = g.createRadialGradient(px, py, 0, px, py, e.r * 6 * dpr)
          grd.addColorStop(0, `rgba(255,170,110,${e.a})`)
          grd.addColorStop(0.4, `rgba(255,89,31,${e.a * 0.5})`)
          grd.addColorStop(1, 'rgba(229,34,34,0)')
          g.fillStyle = grd
          g.beginPath()
          g.arc(px, py, e.r * 6 * dpr, 0, Math.PI * 2)
          g.fill()
        }
        raf = requestAnimationFrame(draw)
      }
      raf = requestAnimationFrame(draw)
    }

    return () => {
      ctx.revert()
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', skip)
      document.documentElement.style.overflow = ''
    }
  }, [show])

  if (!show) return null

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[80] grid place-items-center overflow-hidden bg-ink"
      onClick={() => tl.current?.progress(0.82)}
      style={{ clipPath: 'inset(0 0 0% 0)' }}
    >
      <canvas ref={canvas} className="absolute inset-0 size-full opacity-80" aria-hidden />
      <div
        data-intro="glow"
        aria-hidden
        className="absolute left-1/2 top-1/2 size-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(closest-side, rgba(229,34,34,0.45) 0%, rgba(229,34,34,0.12) 35%, transparent 65%)' }}
      />
      <div className="relative flex flex-col items-center gap-5" aria-hidden>
        <div className="flex items-center gap-4">
          <div data-intro="mark">
            <FlameMark className="h-[clamp(64px,12vw,120px)] w-auto drop-shadow-[0_0_30px_rgba(229,34,34,0.6)]" idPrefix="intro" />
          </div>
          <div className="relative overflow-hidden" data-intro="word">
            <span
              className="display-italic block text-[clamp(64px,14vw,168px)]"
              style={{
                backgroundImage: 'linear-gradient(176deg, #ffffff 0%, #cfcfcf 42%, #7d7d7d 52%, #d9d9d9 64%, #f5f5f5 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              Profire
            </span>
            <span
              data-intro="sweep"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 mix-blend-screen"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(255,200,160,0.85), rgba(255,89,31,0.5), transparent)' }}
            />
          </div>
        </div>
        <p data-intro="tag" className="font-display text-[clamp(14px,2vw,20px)] font-semibold uppercase tracking-[0.42em] text-metal">
          Acenda sua melhor versão
        </p>
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          tl.current?.progress(0.82)
        }}
        className="absolute bottom-6 right-6 min-h-11 rounded-[3px] px-4 text-sm font-semibold text-metal hover:text-bone"
      >
        Pular introdução
      </button>
    </div>
  )
}
