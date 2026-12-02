import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Expand, Orbit, Play, X } from 'lucide-react'
import { media } from '../config/academy'
import { useContent, useHours } from '../services/siteData'
import { hourLabel } from '../lib/format'
import { DemoTag } from '../components/ui/primitives'
import { IllustrativeTag, Photo } from '../components/ui/Photo'
import { usePrefersReducedMotion } from '../hooks'

gsap.registerPlugin(ScrollTrigger)

/** Padrões de material de academia para os espaços de foto (sem simular ambientes que não conhecemos). */
const TEXTURES = ['', 'brushed', '', '', 'brushed', '']
const KNURL = 'repeating-linear-gradient(45deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 9px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.55) 0 2px, transparent 2px 9px)'
const TEXTURE_BG = [
  `radial-gradient(120% 80% at 80% 100%, rgba(229,34,34,0.38), transparent 60%), ${KNURL}, #111`,
  'radial-gradient(100% 70% at 10% 0%, rgba(255,89,31,0.28), transparent 60%), #121212',
  'repeating-radial-gradient(circle at 30% 60%, rgba(255,255,255,0.05) 0 1px, transparent 1px 14px), radial-gradient(90% 70% at 70% 30%, rgba(229,34,34,0.3), transparent 70%), #0f0f0f',
  `radial-gradient(90% 60% at 50% 110%, rgba(255,89,31,0.42), transparent 60%), ${KNURL}, #111`,
  'radial-gradient(90% 90% at 100% 0%, rgba(229,34,34,0.25), transparent 60%), #141414',
  'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.06) 0 2px, transparent 3px) 0 0/18px 18px, radial-gradient(80% 80% at 80% 20%, rgba(229,34,34,0.3), transparent 70%), #101010',
]

export function About() {
  const root = useRef<HTMLElement>(null)
  const [content] = useContent()
  const [hours] = useHours()
  const reduce = usePrefersReducedMotion()

  const openDays = hours.days.filter((d) => d.length).length
  const weekdayOpen = hours.days[1][0]?.open ?? '05:30'
  const weekdayClose = hours.days[1].at(-1)?.close ?? '22:00'

  useGSAP(
    () => {
      if (reduce) return
      gsap.fromTo(
        '[data-about="word"]',
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: '[data-about="body"]', start: 'top 80%', end: 'bottom 45%', scrub: true },
        },
      )
      gsap.from('[data-about="fact"]', {
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: 'expo.out',
        scrollTrigger: { trigger: '[data-about="facts"]', start: 'top 85%' },
      })
    },
    { scope: root, dependencies: [reduce, content.about.body] },
  )

  return (
    <section ref={root} id="academia" aria-labelledby="academia-title" className="relative bg-graphite py-24 md:py-36">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div>
            <h2 id="academia-title" className="display text-[length:var(--text-mega)]">
              {content.about.title}
            </h2>
            <p className="mt-8 max-w-[34ch] text-xl leading-snug text-bone md:text-2xl">{content.about.lead}</p>
          </div>
          <p data-about="body" className="self-end text-[1.35rem] leading-[1.45] text-bone md:text-[1.7rem]">
            {content.about.body.split(' ').map((w, i) => (
              <span key={i} data-about="word">
                {w}{' '}
              </span>
            ))}
          </p>
        </div>

        {/* Fatos verificáveis, calculados a partir dos horários divulgados */}
        <dl data-about="facts" className="mt-20 grid grid-cols-1 border-y border-line sm:grid-cols-3">
          {[
            { v: `${openDays} dias`, k: 'por semana de portas abertas' },
            { v: hourLabel(weekdayOpen), k: 'primeiro horário de segunda a sexta' },
            { v: hourLabel(weekdayClose), k: 'último horário de segunda a sexta' },
          ].map((f, i) => (
            <div key={f.k} data-about="fact" className={`flex items-baseline gap-4 py-7 sm:flex-col sm:gap-2 sm:px-8 ${i ? 'border-t border-line sm:border-l sm:border-t-0' : 'sm:pl-0'}`}>
              <dt className="sr-only">{f.k}</dt>
              <dd className="display-italic text-[clamp(3rem,6vw,5.5rem)] normal-case text-bone">{f.v}</dd>
              <dd className="text-metal">{f.k}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Gallery />
    </section>
  )
}

function Gallery() {
  const track = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [failed, setFailed] = useState<Record<string, boolean>>({})
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)
  const items = media.gallery
  const hasOfficial = items.some((g) => g.src && !g.illustrative)
  const hasIllustrative = items.some((g) => g.src && g.illustrative)

  const update = () => {
    const t = track.current
    if (!t) return
    setCanPrev(t.scrollLeft > 8)
    setCanNext(t.scrollLeft + t.clientWidth < t.scrollWidth - 8)
  }
  useEffect(update, [])

  const scrollBy = (dir: 1 | -1) => {
    const t = track.current
    if (!t) return
    t.scrollBy({ left: dir * t.clientWidth * 0.8, behavior: 'smooth' })
  }

  // arrastar com o mouse (no toque a rolagem nativa já funciona)
  const dragState = useRef<{ x: number; left: number; moved: boolean } | null>(null)

  return (
    <div className="mt-24 md:mt-32">
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <div>
          <h3 className="display text-[clamp(2rem,4vw,3.25rem)]">Estrutura e ambiente</h3>
          <p className="mt-3 max-w-[52ch] text-metal">
            {hasOfficial
              ? 'Equipamentos, ambientes e espaços de treino da ProFire.'
              : hasIllustrative
                ? 'Imagens ilustrativas de banco de imagens, prontas para dar lugar às fotos e vídeos oficiais da ProFire.'
                : 'Espaço preparado para as fotos e vídeos oficiais da ProFire. Assim que as imagens autorizadas forem enviadas, elas aparecem aqui automaticamente.'}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => scrollBy(-1)} disabled={!canPrev} aria-label="Fotos anteriores" className="grid size-12 place-items-center rounded-full border border-line text-bone transition-colors hover:border-bone disabled:opacity-30">
            <ChevronLeft aria-hidden />
          </button>
          <button type="button" onClick={() => scrollBy(1)} disabled={!canNext} aria-label="Próximas fotos" className="grid size-12 place-items-center rounded-full border border-line text-bone transition-colors hover:border-bone disabled:opacity-30">
            <ChevronRight aria-hidden />
          </button>
        </div>
      </div>

      <ul
        ref={track}
        onScroll={update}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' || !track.current) return
          dragState.current = { x: e.clientX, left: track.current.scrollLeft, moved: false }
        }}
        onPointerMove={(e) => {
          const d = dragState.current
          if (!d || !track.current) return
          const dx = e.clientX - d.x
          if (Math.abs(dx) > 4) d.moved = true
          track.current.scrollLeft = d.left - dx
        }}
        onPointerUp={() => setTimeout(() => (dragState.current = null), 0)}
        onPointerLeave={() => (dragState.current = null)}
        className="scrollbar-none mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-[max(1.25rem,calc((100vw-1440px)/2+4rem))] pb-4 md:gap-6"
        aria-label="Galeria da academia"
      >
        {items.map((g, i) => (
          <li key={g.id} className={`shrink-0 snap-start ${i % 3 === 0 ? 'w-[82vw] md:w-[46vw] lg:w-[38vw]' : 'w-[70vw] md:w-[32vw] lg:w-[26vw]'}`}>
            <motion.button
              layoutId={`gal-${g.id}`}
              type="button"
              onClick={() => !dragState.current?.moved && setOpen(i)}
              className={`group relative block aspect-[4/5] w-full overflow-hidden rounded-[2px] text-left ${TEXTURES[i] ?? ''}`}
              style={{ background: TEXTURE_BG[i] }}
              aria-label={`Ampliar: ${g.category}`}
            >
              <Photo
                photo={g}
                sizes="(min-width: 1024px) 38vw, (min-width: 768px) 46vw, 82vw"
                widths={[480, 800, 1200]}
                className="absolute inset-0 size-full object-cover grayscale-[40%] transition-[transform,filter,opacity] duration-700 group-hover:scale-105 group-hover:grayscale-0"
                fallback={<Placeholder category={g.category} video={g.video} />}
                onFail={() => setFailed((f) => ({ ...f, [g.id]: true }))}
              />
              {g.src && !failed[g.id] && (
                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent p-4 pt-20">
                  <span className="display text-[clamp(1.6rem,2.6vw,2.4rem)] text-bone">{g.category}</span>
                  {g.illustrative && <IllustrativeTag />}
                </span>
              )}
              <span className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-ink/60 text-bone opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <Expand size={16} aria-hidden />
              </span>
            </motion.button>
          </li>
        ))}
        <li className="w-[70vw] shrink-0 snap-start md:w-[32vw] lg:w-[26vw]">
          <Tour360 />
        </li>
      </ul>

      <Lightbox index={open} onClose={() => setOpen(null)} onNav={(d) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length))} />
    </div>
  )
}

function Placeholder({ category, video }: { category: string; video: boolean }) {
  return (
    <span className="absolute inset-0 flex flex-col justify-between p-5">
      <span className="flex items-center justify-between">
        <DemoTag title="Espaço reservado para mídia oficial autorizada pela academia">Aguardando foto oficial</DemoTag>
        {video && (
          <span className="grid size-11 place-items-center rounded-full border border-bone/40">
            <Play size={16} aria-hidden />
          </span>
        )}
      </span>
      <span>
        <span className="display block text-[clamp(2rem,3.4vw,3rem)] text-bone">{category}</span>
        <span className="mt-1 block text-sm text-bone/60">ProFire · Bancários</span>
      </span>
    </span>
  )
}

function Tour360() {
  if (media.tour360) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] border border-line">
        <iframe src={media.tour360} title="Tour virtual 360° da ProFire" loading="lazy" className="size-full" allow="fullscreen; gyroscope; accelerometer" />
      </div>
    )
  }
  return (
    <div className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[2px] border border-dashed border-line p-5">
      <div aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full border border-line" />
      <div aria-hidden className="absolute -right-6 -top-6 size-40 rounded-full border border-line/60" />
      <Orbit className="text-flare" aria-hidden />
      <div>
        <p className="display text-[clamp(2rem,3.4vw,3rem)]">Tour virtual 360°</p>
        <p className="mt-2 text-sm text-metal">Integração preparada para Google Street View, Kuula ou Matterport. Disponível após a captura das imagens na academia.</p>
      </div>
    </div>
  )
}

function Lightbox({ index, onClose, onNav }: { index: number | null; onClose: () => void; onNav: (d: 1 | -1) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (index === null) return
    lastFocus.current = document.activeElement as HTMLElement
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNav(1)
      if (e.key === 'ArrowLeft') onNav(-1)
    }
    document.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      lastFocus.current?.focus()
    }
  }, [index === null]) // eslint-disable-line react-hooks/exhaustive-deps

  const g = index !== null ? media.gallery[index] : null
  return (
    <AnimatePresence>
      {g && index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Galeria: ${g.category}`}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/95 p-4 backdrop-blur-sm md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            layoutId={`gal-${g.id}`}
            className={`relative aspect-[4/5] max-h-[82vh] w-full max-w-[min(90vw,62vh)] overflow-hidden rounded-[2px] ${TEXTURES[index] ?? ''}`}
            style={{ background: TEXTURE_BG[index] }}
            onClick={(e) => e.stopPropagation()}
          >
            <Photo photo={g} sizes="(min-width: 768px) 62vh, 90vw" widths={[800, 1200, 1800]} className="absolute inset-0 size-full object-cover" fallback={<Placeholder category={g.category} video={g.video} />} />
          </motion.div>
          {g.src && (
            <p className="absolute left-4 top-6 flex max-w-[60vw] flex-wrap items-center gap-2 text-sm text-bone/75 md:left-10" onClick={(e) => e.stopPropagation()}>
              <span className="font-display text-xl font-bold uppercase text-bone">{g.category}</span>
              {g.illustrative && <IllustrativeTag />}
              {g.credit && <span className="text-xs text-metal">Foto: {g.credit}</span>}
            </p>
          )}
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Fechar galeria" className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-carbon text-bone hover:bg-line">
            <X aria-hidden />
          </button>
          <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-4" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => onNav(-1)} aria-label="Foto anterior" className="grid size-12 place-items-center rounded-full bg-carbon hover:bg-line">
              <ChevronLeft aria-hidden />
            </button>
            <p className="min-w-28 text-center text-sm text-metal" aria-live="polite">
              {index + 1} de {media.gallery.length}
            </p>
            <button type="button" onClick={() => onNav(1)} aria-label="Próxima foto" className="grid size-12 place-items-center rounded-full bg-carbon hover:bg-line">
              <ChevronRight aria-hidden />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
