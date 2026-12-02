/**
 * DADOS INSTITUCIONAIS DA PROFIRE
 * --------------------------------
 * Somente informações divulgadas pela academia (briefing + Instagram @academiaprofire).
 * Campos `null` estão pendentes de confirmação e não são exibidos como fato.
 */
export const academy = {
  name: 'ProFire',
  fullName: 'Academia ProFire',
  concept: 'Acenda sua melhor versão.',
  neighborhood: 'Bancários',
  city: 'João Pessoa',
  state: 'PB',
  /** Endereço completo — PENDENTE de confirmação. Ao preencher, o mapa é ativado automaticamente. */
  address: null as string | null,
  /** Consulta usada no link "Abrir no Google Maps" enquanto o endereço não é confirmado. */
  mapsQuery: 'Academia ProFire Bancários João Pessoa PB',
  timezone: 'America/Fortaleza', // fuso da Paraíba (UTC−3, sem horário de verão)
  whatsapp: {
    display: '(83) 98854-9332',
    e164: '5583988549332',
  },
  instagram: {
    handle: '@academiaprofire',
    url: 'https://www.instagram.com/academiaprofire/',
  },
  /** Desenvolvedora da demonstração */
  builtBy: { name: 'KODEX Technology' },
} as const

/**
 * MÍDIA OFICIAL
 * Coloque as fotos autorizadas em `public/images/` e informe o caminho aqui.
 * Enquanto `src` for null, a interface usa composições gráficas próprias (sem fotos de banco
 * que poderiam sugerir uma estrutura física que a academia não tem).
 */
export const media = {
  logo: null as string | null, // ex.: 'images/logo-profire.svg'
  hero: { src: null as string | null, alt: 'Aluno treinando na ProFire' },
  gallery: [
    { id: 'g1', category: 'Equipamentos', src: null as string | null, alt: 'Equipamentos da ProFire', video: false },
    { id: 'g2', category: 'Ambiente interno', src: null as string | null, alt: 'Ambiente interno da ProFire', video: false },
    { id: 'g3', category: 'Espaço de treino', src: null as string | null, alt: 'Espaço de treinamento da ProFire', video: false },
    { id: 'g4', category: 'Vídeo da academia', src: null as string | null, alt: 'Vídeo da ProFire', video: true },
    { id: 'g5', category: 'Equipe', src: null as string | null, alt: 'Equipe ProFire', video: false },
    { id: 'g6', category: 'Comunidade', src: null as string | null, alt: 'Alunos da ProFire', video: false },
  ],
  /** URL de um tour 360° (Matterport, Kuula, Google Street View). null = recurso preparado, ainda inativo. */
  tour360: null as string | null,
}

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${academy.whatsapp.e164}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function mapsLink() {
  const q = academy.address ? `${academy.address}, ${academy.city} - ${academy.state}` : academy.mapsQuery
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
}
