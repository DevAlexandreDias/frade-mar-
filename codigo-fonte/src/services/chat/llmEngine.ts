import { api, apiEnabled } from '../api/client'
import { ruleEngine } from './ruleEngine'
import type { BotReply, ChatEngine } from './types'

/**
 * ADAPTADOR PARA LLM (opcional, contratado à parte).
 *
 * O navegador NUNCA fala direto com o provedor de IA: envia a mensagem para POST /api/chat
 * no backend FastAPI, que:
 *  - guarda a chave do provedor em variável de ambiente;
 *  - monta o prompt com as MESMAS informações das configs (horários, planos, modalidades) e
 *    instrução para responder apenas com base nelas e encaminhar à recepção quando não souber;
 *  - valida a saída com schema (texto + ações permitidas de uma allowlist);
 *  - aplica rate limit por IP/sessão, limite de tokens e orçamento mensal;
 *  - registra custo/latência sem dados pessoais.
 * Se a API falhar ou não estiver configurada, o motor por regras responde.
 */
export const llmEngine: ChatEngine = {
  id: 'llm-gateway',
  async reply(input, ctx, memory) {
    if (!apiEnabled) return ruleEngine.reply(input, ctx, memory)
    try {
      return await api<BotReply>('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ message: input.slice(0, 600), lastIntent: memory.lastIntent }),
        timeoutMs: 15_000,
      })
    } catch {
      return ruleEngine.reply(input, ctx, memory)
    }
  },
}

/** Troque para `llmEngine` quando o backend /api/chat estiver no ar. */
export const activeChatEngine: ChatEngine = ruleEngine
