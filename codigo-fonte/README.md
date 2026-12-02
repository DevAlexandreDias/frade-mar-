# ProFire — Experiência fitness digital

Demonstração comercial desenvolvida pela **KODEX Technology** para a **Academia ProFire** (Bancários, João Pessoa — PB).
Conceito: **ACENDA SUA MELHOR VERSÃO.**

> ⚠️ Demonstração. Preços, horários de turmas, equipe, alunos, indicadores e pagamentos são **fictícios** e aparecem com o selo "Demonstrativo". Nenhuma cobrança é feita e não há autenticação real.

## O que tem

| Área | Rota | Destaques |
|---|---|---|
| Site | `#/` | Abertura cinematográfica, hero com tipografia "aço aquecido" que reage ao cursor, anilha 3D (Three.js/R3F) com narrativa FORÇA → DISCIPLINA → EVOLUÇÃO e versão estática para aparelhos modestos, galeria horizontal com ampliação, modalidades com filtros na URL, PRO MATCH, planos com periodicidade e comparação, aula experimental, calculadora de IMC + meta de constância, horários com status "Aberta agora" no fuso da Paraíba |
| Modalidade | `#/modalidades/:slug` | Página própria por modalidade, horários (demo), botão de interesse |
| Matrícula | `#/matricula` | 5 etapas: plano → dados → revisão → pagamento demonstrativo (Pix/cartão/recepção) → confirmação |
| FIRE ASSIST | botão flutuante / barra inferior | Chatbot por regras com contexto ("e no sábado?"), responde só com dados cadastrados e encaminha para o WhatsApp |
| ProFire Hub | `#/hub` | Dashboard, ficha de treino, registro de cargas, mapa muscular interativo, evolução de medidas e metas, calendário, mensalidade, notificações, mensagens com a recepção, FIRE CHALLENGE (níveis, medalhas, ranking opcional) |
| Painel | `#/admin` | KPIs, CRM kanban (arrastar ou selecionar etapa), matrículas e aulas, mensalidades, gestão de planos/modalidades/professores/horários/fichas/conteúdo, exportação CSV |

Tudo o que o visitante envia pelo site (PRO MATCH com consentimento, aula experimental, matrícula, contato pelo assistente) aparece no CRM do painel — no mesmo navegador, porque a demo usa `localStorage`.

## Rodar

```bash
npm install
npm run dev        # desenvolvimento
npm test           # testes da lógica (horários, PRO MATCH, IMC, FIRE ASSIST, CSV)
npm run build      # gera dist/
```

## Publicar

O build usa `base: './'` e rotas com `#`, então a mesma pasta `dist/` funciona em qualquer caminho.

- **GitHub Pages (branch gh-pages):** `npm run deploy` (usa o pacote `gh-pages`; inclui `.nojekyll`). Em *Settings → Pages*, escolha a branch `gh-pages`.
- **Cloudflare Pages:** comando `npm run build`, pasta `dist`. O arquivo `public/_headers` aplica cabeçalhos de segurança (CSP, HSTS, etc.).

## Onde trocar o conteúdo

| O quê | Arquivo |
|---|---|
| Dados verificados (nome, bairro, WhatsApp, Instagram, fuso, **endereço**) | `src/config/academy.ts` |
| Fotos, logotipo, vídeos e tour 360° | `public/images/` + objeto `media` em `src/config/academy.ts` (hoje com fotos genéricas, marcadas como "Imagem ilustrativa") |
| Horários, feriados e datas especiais | `src/config/hours.ts` (ou pelo painel) |
| Textos da página inicial e modo de preço | `src/config/content.ts` (ou pelo painel) |
| Modalidades (a confirmar) | `src/config/demo/modalities.ts` |
| Planos e valores (demonstrativos) | `src/config/demo/plans.ts` |
| Equipe, aluno e dados fictícios | `src/config/demo/` |
| Paleta e tipografia (design system) | `src/index.css` (`@theme`) |

Ao preencher `academy.address`, o mapa do Google é ativado automaticamente. Para usar as fotos oficiais, troque os `src` do objeto `media` por arquivos em `public/images/` e marque `illustrative: false`. Se alguma foto não carregar, o site volta sozinho para a composição gráfica.

### Créditos das fotos genéricas

Todas de bancos com licença livre para uso comercial (Unsplash License / Pexels License), carregadas direto do CDN de cada banco:

- Hero: Victor Freitas (Unsplash)
- Galeria: Mohamed Fareed, Eduardo Cano Photo Co., Benjamin Brunner, Cristian Londono, Jonathan Borba, Nathan Dumlao (Unsplash)
- Modalidades: Unsplash (musculação, acompanhamento), Pexels (funcional), Centre for Ageing Better (dança), Anastase Maragos (Muay Thai), Siora Photography (avaliação física)

Elas não mostram a estrutura da ProFire e devem ser substituídas pelas fotos oficiais antes do lançamento.

## Arquitetura

```
src/
  config/          dados institucionais, horários, conteúdo e dados demo
  lib/             lógica pura e testada (horários, PRO MATCH, IMC, gamificação, CSV, datas)
  services/
    api/           cliente HTTP + contratos da futura API FastAPI/PostgreSQL
    chat/          motor por regras + adaptador para LLM via backend
    payments/      interface de gateway (demo → Mercado Pago/Asaas)
    auth/          sessão de demonstração (substituir por auth no servidor)
    leads/         repositório do CRM
    siteData.ts    fonte de dados do site (configs + edições do painel)
  components/      UI, marca, 3D, gráficos, anatomia, layouts
  sections/        seções da página inicial
  pages/           páginas, Hub e Painel (carregados sob demanda)
```

### Integrações preparadas

- **FastAPI + PostgreSQL:** rotas e tabelas sugeridas em `src/services/api/contracts.ts`; defina `VITE_API_URL` (veja `.env.example`).
- **Pagamento:** implemente `PaymentGateway` chamando o backend; preço calculado e confirmação por webhook **no servidor**.
- **WhatsApp Business:** hoje os botões usam links `wa.me` com mensagem pronta; a API oficial entra no backend.
- **IA:** troque `activeChatEngine` para `llmEngine` quando existir `POST /api/chat` (chave só no servidor, saída validada, limites de custo). Se a API falhar, o motor por regras responde.

## Segurança e LGPD (para produção)

- A área do aluno e o painel **não têm proteção real** nesta demo. Antes de usar dados reais: autenticação no servidor, sessão em cookie HttpOnly, autorização por papel em cada rota, MFA para admin.
- Formulários coletam o mínimo e pedem consentimento explícito; a política de privacidade em `#/privacidade` é um modelo para revisão jurídica.
- CSV exportado neutraliza fórmulas (`=`, `+`, `-`, `@`).
- Nenhum número de cartão passa pelo site; o checkout é do gateway.

## Acessibilidade e desempenho

HTML semântico, foco visível, navegação por teclado, `prefers-reduced-motion` (desliga abertura, 3D e animações), alvos de toque ≥ 44 px, `aria-live` em resultados, título e foco atualizados a cada rota, 3D e áreas internas carregados sob demanda, fontes self-hosted. Testado em 360, 390, 768, 1024, 1440 e 1920 px sem overflow horizontal.
