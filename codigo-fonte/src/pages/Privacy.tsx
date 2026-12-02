import { useState } from 'react'
import { academy, whatsappLink } from '../config/academy'
import { useRouteAnnouncer } from '../hooks'
import { clearDemoData } from '../lib/storage'
import { Button } from '../components/ui/Button'
import { DemoTag } from '../components/ui/primitives'

export default function Privacy() {
  useRouteAnnouncer('Privacidade | ProFire')
  const [cleared, setCleared] = useState(false)
  return (
    <article className="bg-ink pb-24 pt-[120px]">
      <div className="container-x max-w-3xl">
        <DemoTag>Modelo para revisão jurídica</DemoTag>
        <h1 className="display mt-5 text-[clamp(2.8rem,7vw,5rem)]">Privacidade</h1>
        <div className="mt-8 space-y-6 text-[1.05rem] leading-relaxed text-bone/85">
          <p>
            Esta é uma demonstração da plataforma da {academy.fullName}. Nesta versão, os dados digitados nos formulários (nome, telefone, respostas do PRO MATCH e da matrícula) ficam salvos apenas neste navegador e não são enviados a nenhum servidor.
          </p>
          <h2 className="display pt-4 text-3xl">Na versão final</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>Coletamos apenas o necessário para responder ao seu contato, agendar aulas e formalizar a matrícula (LGPD, art. 6º).</li>
            <li>Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados pelo WhatsApp {academy.whatsapp.display}.</li>
            <li>Pagamentos são processados pelo gateway contratado; a ProFire não armazena dados de cartão.</li>
            <li>Dados de avaliação física são tratados como dados sensíveis, com acesso restrito à equipe responsável.</li>
            <li>Registros de acesso são mantidos por 6 meses, conforme o Marco Civil da Internet.</li>
          </ul>
          <p>O texto definitivo deve ser revisado pela ProFire com apoio jurídico, incluindo o encarregado (DPO) ou canal de contato do titular.</p>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => {
              clearDemoData()
              setCleared(true)
            }}
          >
            Apagar meus dados desta demonstração
          </Button>
          <Button href={whatsappLink('Olá! Tenho uma solicitação sobre meus dados pessoais.')} target="_blank" rel="noopener noreferrer" variant="ghost">
            Falar sobre meus dados
          </Button>
        </div>
        {cleared && (
          <p role="status" className="mt-4 text-sm text-ok">
            Pronto: os dados da demonstração foram apagados deste navegador.
          </p>
        )}
      </div>
    </article>
  )
}
