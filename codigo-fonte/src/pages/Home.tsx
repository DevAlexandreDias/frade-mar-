import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Hero } from '../sections/Hero'
import { Force } from '../sections/Force'
import { About } from '../sections/About'
import { Modalities } from '../sections/Modalities'
import { ProMatch } from '../sections/ProMatch'
import { Plans } from '../sections/Plans'
import { Trial } from '../sections/Trial'
import { Calculator } from '../sections/Calculator'
import { HoursLocation } from '../sections/HoursLocation'
import { useRouteAnnouncer } from '../hooks'

export default function Home() {
  useRouteAnnouncer('ProFire Academia | Bancários, João Pessoa — Acenda sua melhor versão')
  const location = useLocation()
  const state = location.state as { scrollTo?: string; modality?: string } | null
  const [modality, setModality] = useState<string | undefined>(state?.modality)

  // Navegação vinda de outras páginas/seções: rola até a seção pedida
  useEffect(() => {
    if (state?.modality) setModality(state.modality)
    if (!state?.scrollTo) return
    const id = state.scrollTo
    const t = setTimeout(() => {
      ScrollTrigger.refresh()
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }, 120)
    return () => clearTimeout(t)
  }, [location.key]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Hero />
      <Force />
      <About />
      <Modalities />
      <ProMatch />
      <Plans />
      <Trial initialModality={modality} />
      <Calculator />
      <HoursLocation />
    </>
  )
}
