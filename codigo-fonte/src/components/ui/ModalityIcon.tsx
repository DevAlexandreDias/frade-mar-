import { Activity, ClipboardCheck, Dumbbell, Music, Swords, Users, type LucideProps } from 'lucide-react'
import type { Modality } from '../../types'

const MAP = { dumbbell: Dumbbell, activity: Activity, music: Music, swords: Swords, clipboard: ClipboardCheck, users: Users }

export function ModalityIcon({ icon, ...props }: { icon: Modality['icon'] } & LucideProps) {
  const I = MAP[icon]
  return <I aria-hidden {...props} />
}

/** Medidor de intensidade com texto (não depende só de cor). */
export function IntensityMeter({ level, color = '#ff591f' }: { level: Modality['intensity']; color?: string }) {
  const n = level === 'leve' ? 1 : level === 'moderada' ? 2 : 3
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex items-end gap-[3px]" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className="w-[5px] rounded-[1px]" style={{ height: 6 + i * 4, background: i <= n ? color : '#2b2b2b' }} />
        ))}
      </span>
      <span className="text-sm text-bone/80">Intensidade {level}</span>
    </span>
  )
}
