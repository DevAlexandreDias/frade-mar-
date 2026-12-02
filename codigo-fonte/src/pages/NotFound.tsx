import { Button } from '../components/ui/Button'
import { useRouteAnnouncer } from '../hooks'

export default function NotFound() {
  useRouteAnnouncer('Página não encontrada | ProFire')
  return (
    <section className="grid min-h-[80svh] place-items-center bg-ink px-6 pt-[72px] text-center">
      <div>
        <p className="display-italic text-[clamp(6rem,22vw,16rem)] leading-none text-transparent [-webkit-text-stroke:2px_#e52222]">404</p>
        <h1 className="display mt-4 text-4xl">Essa página saiu do treino</h1>
        <p className="mx-auto mt-3 max-w-md text-metal">O endereço pode ter mudado. Volte ao início ou veja as modalidades.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/">Voltar ao início</Button>
          <Button to="/" state={{ scrollTo: 'modalidades' }} variant="outline">
            Ver modalidades
          </Button>
        </div>
      </div>
    </section>
  )
}
