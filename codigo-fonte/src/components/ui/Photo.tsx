import { useState, type ReactNode } from 'react'
import { ImageIcon } from 'lucide-react'
import { photoSrcSet, photoUrl, type MediaPhoto } from '../../config/academy'
import { cn } from '../../lib/format'

/**
 * Foto responsiva com:
 * - srcset/sizes (o navegador baixa só o tamanho necessário);
 * - entrada suave ao carregar;
 * - fallback automático (se a imagem falhar, mostra a composição gráfica).
 */
export function Photo({
  photo,
  sizes = '100vw',
  widths = [640, 960, 1440, 1920],
  className,
  priority,
  fallback = null,
  onFail,
}: {
  photo?: MediaPhoto | null
  sizes?: string
  widths?: number[]
  className?: string
  priority?: boolean
  fallback?: ReactNode
  onFail?: () => void
}) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading')
  if (!photo?.src || state === 'error') return <>{fallback}</>
  return (
    <img
      src={photoUrl(photo.src, widths[Math.min(1, widths.length - 1)])}
      srcSet={photoSrcSet(photo.src, widths)}
      sizes={sizes}
      alt={photo.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onLoad={() => setState('ok')}
      onError={() => {
        setState('error')
        onFail?.()
      }}
      style={photo.focus ? { objectPosition: photo.focus } : undefined}
      className={cn('transition-opacity duration-700', state === 'ok' ? 'opacity-100' : 'opacity-0', className)}
    />
  )
}

/** Selo discreto para fotos genéricas (não são da academia). */
export function IllustrativeTag({ className }: { className?: string }) {
  return (
    <span
      title="Foto genérica de banco de imagens. Será substituída pelas fotos oficiais da ProFire."
      className={cn('inline-flex items-center gap-1 rounded-full bg-ink/70 px-2 py-0.5 text-[11px] font-medium text-bone/75 backdrop-blur-sm', className)}
    >
      <ImageIcon size={11} aria-hidden /> Imagem ilustrativa
    </span>
  )
}
