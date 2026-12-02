/**
 * TEXTOS EDITÁVEIS DO SITE
 * Valores padrão. O painel administrativo (Conteúdo do site) sobrescreve estes textos
 * na demonstração; em produção, viriam do CMS/backend.
 */
export const defaultContent = {
  hero: {
    titleTop: 'Acenda sua',
    titleBottom: 'melhor versão.',
    subtitle: 'Seu próximo nível começa aqui. Treine, evolua e supere seus limites com a ProFire.',
    ctaPrimary: 'Quero começar',
    ctaSecondary: 'Conhecer a academia',
  },
  about: {
    title: 'Mais que uma academia.',
    lead: 'Um lugar no coração dos Bancários para quem decidiu que hoje é dia de treino — e amanhã também.',
    body: 'Aqui, cada série conta uma história de disciplina. Tem quem chega às 5h30 para começar o dia com energia e quem fecha a noite às 22h deixando o cansaço do trabalho para trás. O que une todo mundo é a vontade de evoluir.',
  },
  /** Faixa de aviso no topo do site (vazia = oculta). Ex.: "Horário especial no feriado de 25/12". */
  announcement: '',
  /** 'demo' mostra os valores demonstrativos; 'consult' troca todos os preços por "Consultar valor". */
  priceMode: 'demo' as 'demo' | 'consult',
}

export type SiteContent = typeof defaultContent
