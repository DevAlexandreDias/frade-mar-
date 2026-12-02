import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { MapPin } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { StatusDot } from '../components/ui/primitives'
import { academy, media } from '../config/academy'
import { useFinePointer, useGoToSection, useNow, usePrefersReducedMotion } from '../hooks'
import { useContent, useHours } from '../services/siteData'
import { getOpenStatus } from '../lib/hours'
import { introState } from '../lib/introState'
import { IllustrativeTag, Photo } from '../components/ui/Photo'

gsap.registerPlugin(ScrollTrigger)

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const [content] = useContent()
  const [hours] = useHours()
  const now = useNow()
  const status = getOpenStatus(hours, now, academy.timezone)
  const go = useGoToSection()
  const fine = useFinePointer()
  const reduce = usePrefersReducedMotion()

  useGSAP(
    () => {
      const delay = introState.playing ? 2.25 : 0.15
      introState.playing = false
      if (reduce) {
        gsap.set(title.current, { '--hx': '72%', '--hy': '62%' })
        return
      }
      const tl = gsap.timeline({ delay, defaults: { ease: 'expo.out' } })
      tl.from('[data-hero="line"]', { yPercent: 112, duration: 1.2, stagger: 0.11 })
        .from('[data-hero="fade"]', { opacity: 0, y: 18, duration: 0.9, stagger: 0.08 }, '-=0.75')
        // passagem de luz pelo título, depois a "tocha" repousa
        .fromTo(title.current, { '--hx': '-25%', '--hy': '40%' }, { '--hx': '74%', '--hy': '64%', duration: 1.8, ease: 'power2.inOut' }, 0.35)

      // sem cursor (toque): a "tocha" passeia devagar pelo título
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        tl.to(title.current, { '--hx': '18%', '--hy': '30%', duration: 5, ease: 'sine.inOut', repeat: -1, yoyo: true })
      }

      // foto: aproximação lenta na entrada + parallax
      gsap.fromTo('[data-hero="photo"]', { scale: 1.12 }, { scale: 1, duration: 2.8, ease: 'power2.out', delay: Math.max(0, delay - 0.4) })
      gsap.to('[data-hero="photo"]', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })

      // parallax suave
      gsap.to('[data-hero="title-wrap"]', {
        yPercent: -18,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.to('[data-hero="forge"]', {
        yPercent: 22,
        scale: 1.15,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.to('[data-hero="reflection"]', {
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: '40% top', scrub: true },
      })
    },
    { scope: root, dependencies: [reduce] },
  )

  const onMove = (e: React.PointerEvent) => {
    if (!fine || reduce || !title.current || !root.current) return
    const t = title.current.getBoundingClientRect()
    title.current.style.setProperty('--hx', `${e.clientX - t.left}px`)
    title.current.style.setProperty('--hy', `${e.clientY - t.top}px`)
    const r = root.current.getBoundingClientRect()
    root.current.style.setProperty('--lx', `${((e.clientX - r.left) / r.width) * 100}%`)
    root.current.style.setProperty('--ly', `${((e.clientY - r.top) / r.height) * 100}%`)
  }

  return (
    <section
      ref={root}
      id="inicio"
      aria-labelledby="hero-title"
      onPointerMove={onMove}
      className="brushed grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink pt-[72px]"
      style={{ '--lx': '78%', '--ly': '70%' } as React.CSSProperties}
    >
      {/* Foto oficial (quando disponível), tratada em monocromia com luz vermelha */}
      {media.hero.src && (
        <>
          <div aria-hidden data-hero="photo" className="absolute inset-0 -z-20 overflow-hidden">
            <Photo
              photo={{ ...media.hero, alt: '' }}
              priority
              widths={[800, 1280, 1920, 2560]}
              className="absolute inset-0 size-full object-cover grayscale contrast-[1.15] brightness-[0.6]"
            />
            {/* duotone: tom vermelho da marca sobre a foto em preto e branco */}
            <div className="absolute inset-0 bg-ember/40 mix-blend-color" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/10 max-md:bg-ink/60 max-md:bg-none" />
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/80 to-transparent" />
          </div>
          {media.hero.illustrative && <IllustrativeTag className="absolute right-4 top-[84px] z-10 md:right-8" />}
        </>
      )}

      {/* Forja: luz incandescente que "respira" no canto */}
      <div aria-hidden data-hero="forge" className="pointer-events-none absolute -bottom-[30vmax] -right-[22vmax] -z-10 size-[80vmax]">
        <div
          className="size-full rounded-full"
          style={{
            background: 'radial-gradient(closest-side, rgba(255,89,31,0.42) 0%, rgba(229,34,34,0.28) 22%, rgba(196,28,28,0.10) 45%, transparent 66%)',
            animation: 'breathe 7s ease-in-out infinite',
          }}
        />
      </div>
      {/* Luz que acompanha o cursor */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 transition-[background] duration-300"
        style={{ background: 'radial-gradient(38vmax circle at var(--lx) var(--ly), rgba(229,34,34,0.14), transparent 60%)' }}
      />

      <div className="container-x relative flex flex-1 flex-col justify-center py-12 md:py-16">
        <div data-hero="title-wrap" className="relative">
          <h1 id="hero-title" ref={title} className="heat-text display-italic hero-size" style={{ '--hr': fine ? '16vmax' : '20vmax' } as React.CSSProperties}>
            <span className="block overflow-hidden pb-[0.04em] pr-[0.08em]">
              <span data-hero="line" className="block">
                {content.hero.titleTop}
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em] pr-[0.08em]">
              <span data-hero="line" className="block">
                {content.hero.titleBottom}
              </span>
            </span>
          </h1>
          {/* Reflexo no piso polido */}
          <div
            aria-hidden
            data-hero="reflection"
            className="display-italic hero-size pointer-events-none mt-1 hidden origin-top -scale-y-100 select-none leading-[0.86] md:block"
            style={{
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 70%)',
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 70%)',
              color: 'rgba(229,34,34,0.5)',
              filter: 'blur(1.5px)',
              height: '0.42em',
              overflow: 'hidden',
            }}
          >
            {content.hero.titleBottom}
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:-mt-[0.18em] lg:grid-cols-[minmax(0,34rem)_1fr] lg:items-end">
          <p data-hero="fade" className="max-w-[34rem] text-[1.125rem] leading-relaxed text-bone/80 md:text-[1.25rem]">
            {content.hero.subtitle}
          </p>
          <div data-hero="fade" className="flex flex-wrap gap-3 lg:justify-end">
            <Button size="lg" magnetic onClick={() => go('pro-match')}>
              {content.hero.ctaPrimary}
            </Button>
            <Button size="lg" variant="outline" magnetic onClick={() => go('academia')}>
              {content.hero.ctaSecondary}
            </Button>
          </div>
        </div>
      </div>

      <div className="container-x relative pb-24 lg:pb-8">
        <div data-hero="fade" className="relative flex flex-wrap items-center justify-between gap-x-8 gap-y-3 pt-5 text-sm text-bone/80">
          <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-line via-ember/70 to-line" />
          <p className="flex items-center gap-2">
            <MapPin size={16} className="text-flare" aria-hidden />
            {academy.neighborhood}, {academy.city} — {academy.state}
          </p>
          <button type="button" onClick={() => go('horarios')} className="flex min-h-11 items-center gap-2.5 text-left hover:text-bone" aria-live="polite">
            <StatusDot open={status.open} />
            <span>
              <strong className="font-semibold text-bone">{status.headline}</strong>
              <span className="text-metal"> — {status.detail}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => go('forca')}
            className="hidden min-h-11 items-center gap-3 text-metal hover:text-bone sm:flex"
            aria-label="Rolar para a próxima seção"
          >
            <span className="relative h-9 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 bg-flare" style={{ animation: 'scroll-cue 2.2s ease-in-out infinite' }} />
            </span>
            Role para descobrir
          </button>
        </div>
      </div>
    </section>
  )
}
