import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Hand } from 'lucide-react'
import { StaticPlate } from '../components/three/StaticPlate'
import type { PlateControls } from '../components/three/PlateScene'
import { useInView, useMediaQuery, usePrefersReducedMotion } from '../hooks'

gsap.registerPlugin(ScrollTrigger)

const PlateScene = lazy(() => import('../components/three/PlateScene'))

const WORDS = [
  { word: 'Força', line: 'Cada repetição constrói a base. A carga que hoje pesa, amanhã aquece.' },
  { word: 'Disciplina', line: 'Aparecer nos dias difíceis. É ela que transforma vontade em rotina.' },
  { word: 'Evolução', line: 'O progresso que você sente no corpo e acompanha em números.' },
]

/** Usa 3D só quando o aparelho aguenta; caso contrário, versão estática. */
function canRender3D() {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
    if (nav.connection?.saveData) return false
    if ((nav.hardwareConcurrency ?? 8) < 4) return false
    if (nav.deviceMemory && nav.deviceMemory < 4) return false
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

class GLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export function Force() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const reduce = usePrefersReducedMotion()
  const compact = useMediaQuery('(max-width: 767px)')
  const [use3D] = useState(() => canRender3D())
  const near = useInView(root, '300px 0px', true)
  const visible = useInView(stage, '0px')
  const controls = useRef<PlateControls>({ progress: 0, px: 0, py: 0, drag: 0, dragVel: 0, compact })
  const [step, setStep] = useState(0)

  useEffect(() => {
    controls.current.compact = compact
  }, [compact])

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reduce ? false : 0.6,
        onUpdate: (self) => {
          controls.current.progress = self.progress
          const s = self.progress < 0.36 ? 0 : self.progress < 0.68 ? 1 : 2
          setStep((prev) => (prev === s ? prev : s))
        },
      })
    },
    { scope: root, dependencies: [reduce] },
  )

  // ponteiro + arraste (touch-action: pan-y preserva a rolagem vertical no celular)
  const drag = useRef<{ x: number; t: number } | null>(null)
  const onPointerMove = (e: React.PointerEvent) => {
    const r = stage.current?.getBoundingClientRect()
    if (!r) return
    controls.current.px = ((e.clientX - r.left) / r.width) * 2 - 1
    controls.current.py = ((e.clientY - r.top) / r.height) * 2 - 1
    if (drag.current) {
      const dx = e.clientX - drag.current.x
      const dt = Math.max(1, e.timeStamp - drag.current.t)
      controls.current.dragVel = THREEclamp((dx / dt) * 18, -14, 14)
      drag.current = { x: e.clientX, t: e.timeStamp }
    }
  }

  const show3D = use3D && !reduce

  return (
    <section ref={root} id="forca" aria-labelledby="forca-title" className="relative h-[240vh] bg-ink md:h-[320vh]">
      <div
        ref={stage}
        className="sticky top-0 h-[100svh] overflow-hidden"
        onPointerMove={onPointerMove}
        onPointerDown={(e) => (drag.current = { x: e.clientX, t: e.timeStamp })}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onPointerLeave={() => {
          drag.current = null
          controls.current.px = 0
          controls.current.py = 0
        }}
        style={{ touchAction: 'pan-y' }}
      >
        {/* luz de estúdio */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(60% 50% at 50% 58%, rgba(229,34,34,0.16), transparent 70%), radial-gradient(40% 30% at 50% 100%, rgba(255,89,31,0.10), transparent 70%)' }}
        />
        <div className="absolute inset-0">
          {show3D ? (
            near && (
              <GLBoundary fallback={<StaticFallback step={step} compact={compact} />}>
                <Suspense fallback={<StaticFallback step={step} compact={compact} />}>
                  <PlateScene controls={controls} active={visible} />
                </Suspense>
              </GLBoundary>
            )
          ) : (
            <StaticFallback step={step} compact={compact} />
          )}
        </div>

        <div className="container-x pointer-events-none relative flex h-full flex-col justify-between pb-24 pt-24 md:pb-14">
          <h2 id="forca-title" className="display max-w-[12ch] text-[clamp(2rem,4vw,3.5rem)] !leading-[1] text-bone">
            A força está em você.
          </h2>

          <div className="relative min-h-[11rem] md:min-h-[16rem]">
            {WORDS.map((w, i) => {
              const side = compact ? 'items-start text-left' : i === 1 ? 'md:items-end md:text-right items-start' : i === 2 ? 'items-center text-center' : 'items-start text-left'
              return (
                <div
                  key={w.word}
                  aria-hidden={step !== i}
                  className={`absolute inset-x-0 bottom-0 flex flex-col ${side} transition-[opacity,transform,filter] duration-700 ease-[var(--ease-out-expo)] ${
                    step === i ? 'translate-y-0 opacity-100 blur-0' : step > i ? '-translate-y-8 opacity-0 blur-sm' : 'translate-y-8 opacity-0 blur-sm'
                  }`}
                >
                  <p className="display-italic text-[length:var(--text-mega)] text-bone">
                    {w.word}
                    <span className="text-ember">.</span>
                  </p>
                  <p className="mt-5 max-w-[30ch] text-[1.05rem] text-bone/75 md:text-lg">{w.line}</p>
                </div>
              )
            })}
          </div>

          <div className="flex items-center justify-between text-sm text-metal">
            <p className="flex items-center gap-2">
              {show3D && (
                <>
                  <Hand size={16} aria-hidden /> Arraste para girar
                </>
              )}
            </p>
            <ol className="flex gap-2" aria-label="Progresso da narrativa">
              {WORDS.map((w, i) => (
                <li key={w.word} className={`h-1 w-10 rounded-full transition-colors duration-500 ${step >= i ? 'bg-flare' : 'bg-line'}`}>
                  <span className="sr-only">{w.word}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

function THREEclamp(v: number, a: number, b: number) {
  return Math.min(b, Math.max(a, v))
}

function StaticFallback({ step, compact }: { step: number; compact: boolean }) {
  const pos = compact ? 'left-1/2 top-[34%] w-[68vw]' : step === 1 ? 'left-[30%] top-1/2 w-[34vw]' : step === 2 ? 'left-1/2 top-[46%] w-[34vw]' : 'left-[70%] top-1/2 w-[34vw]'
  return (
    <div className={`absolute ${pos} max-w-[520px] -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-[var(--ease-out-expo)]`}>
      <StaticPlate className="w-full drop-shadow-[0_30px_60px_rgba(229,34,34,0.25)]" />
    </div>
  )
}
