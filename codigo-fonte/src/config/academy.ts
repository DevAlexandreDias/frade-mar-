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
 * MÍDIA
 * -----
 * Nesta demonstração as fotos são GENÉRICAS, de bancos de imagem com licença livre
 * (Unsplash License / Pexels License) e aparecem com o selo "Imagem ilustrativa".
 * Elas NÃO mostram a estrutura real da ProFire.
 *
 * Para usar as fotos oficiais: coloque os arquivos autorizados em `public/images/`
 * e troque `src` por 'images/nome-do-arquivo.webp', com `illustrative: false`.
 * Se uma imagem não carregar, a interface volta automaticamente para a composição gráfica.
 */
export interface MediaPhoto {
  src: string | null
  alt: string
  /** Fotógrafo e banco de imagem (exibido na ampliação e no README) */
  credit?: string
  /** true = foto genérica, não é da academia */
  illustrative?: boolean
  /** foco do recorte (CSS object-position) */
  focus?: string
}

const unsplash = (id: string) => `https://images.unsplash.com/${id}`
const pexels = (id: string) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`

export const media = {
  logo: null as string | null, // ex.: 'images/logo-profire.svg'
  hero: {
    src: unsplash('photo-1517838277536-f5f99be501cd'),
    alt: 'Atleta segurando uma barra olímpica em um box de treino',
    credit: 'Victor Freitas / Unsplash',
    illustrative: true,
    focus: '60% 40%',
  } as MediaPhoto,
  gallery: [
    { id: 'g1', category: 'Equipamentos', video: false, src: unsplash('photo-1637430308606-86576d8fef3c'), alt: 'Fileira de aparelhos de musculação sob luz vermelha', credit: 'Mohamed Fareed / Unsplash', illustrative: true },
    { id: 'g2', category: 'Peso livre', video: false, src: unsplash('photo-1620188467120-5042ed1eb5da'), alt: 'Barra carregada com anilhas no piso da academia', credit: 'Eduardo Cano Photo Co. / Unsplash', illustrative: true },
    { id: 'g3', category: 'Espaço de treino', video: false, src: unsplash('photo-1646492169621-d8da8016354a'), alt: 'Barra olímpica em preto e branco', credit: 'Benjamin Brunner / Unsplash', illustrative: true },
    { id: 'g4', category: 'Força', video: false, src: unsplash('photo-1639660299469-9e9279364c97'), alt: 'Mulher levantando uma barra em uma academia', credit: 'Cristian Londono / Unsplash', illustrative: true },
    { id: 'g5', category: 'Preparação', video: false, src: unsplash('photo-1549060279-7e168fcee0c2'), alt: 'Pessoa se preparando para levantar a barra', credit: 'Jonathan Borba / Unsplash', illustrative: true },
    { id: 'g6', category: 'Detalhes', video: false, src: unsplash('photo-1589579234096-25cb6b83e021'), alt: 'Halter vermelho e prata sobre superfície escura', credit: 'Nathan Dumlao / Unsplash', illustrative: true },
  ] as (MediaPhoto & { id: string; category: string; video: boolean })[],
  /** Foto por modalidade (mantida fora dos dados editáveis para não ficar desatualizada no navegador) */
  modalities: {
    musculacao: { src: unsplash('photo-1513352098199-8ccf457b35a8'), alt: 'Homem fazendo agachamento com barra', credit: 'Unsplash', illustrative: true },
    funcional: { src: pexels('3076511'), alt: 'Mulher treinando com cordas navais', credit: 'Pexels', illustrative: true },
    danca: { src: unsplash('photo-1756314355464-96764066ed21'), alt: 'Turma dançando em um estúdio', credit: 'Centre for Ageing Better / Unsplash', illustrative: true },
    'muay-thai': { src: unsplash('photo-1773289338244-b3e881c7020c'), alt: 'Mulher treinando Muay Thai', credit: 'Anastase Maragos / Unsplash', illustrative: true },
    'avaliacao-fisica': { src: unsplash('photo-1523901839036-a3030662f220'), alt: 'Fita métrica em close', credit: 'Siora Photography / Unsplash', illustrative: true },
    acompanhamento: { src: unsplash('photo-1758875570185-eaed16371474'), alt: 'Professora orientando aluno durante flexões', credit: 'Unsplash', illustrative: true },
  } as Record<string, MediaPhoto>,
  /** URL de um tour 360° (Matterport, Kuula, Google Street View). null = recurso preparado, ainda inativo. */
  tour360: null as string | null,
}

/** URL redimensionada pelo CDN do banco de imagem (arquivos locais são usados como estão). */
export function photoUrl(src: string, width: number) {
  if (src.includes('images.unsplash.com')) return `${src}?auto=format&fit=crop&w=${width}&q=70`
  if (src.includes('images.pexels.com')) return `${src}?auto=compress&cs=tinysrgb&w=${width}`
  return src
}

export function photoSrcSet(src: string, widths: number[]) {
  if (!/images\.(unsplash|pexels)\.com/.test(src)) return undefined
  return widths.map((w) => `${photoUrl(src, w)} ${w}w`).join(', ')
}

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${academy.whatsapp.e164}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function mapsLink() {
  const q = academy.address ? `${academy.address}, ${academy.city} - ${academy.state}` : academy.mapsQuery
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
}
