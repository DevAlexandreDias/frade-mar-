/**
 * Cliente HTTP para a futura API (Python + FastAPI).
 * - URL base em VITE_API_URL (pública por natureza; nenhum segredo no frontend).
 * - Sessão por cookie HttpOnly + SameSite definido pelo backend (credentials: 'include').
 * - Timeout e erro genérico para o usuário; detalhes ficam nos logs do servidor.
 * Enquanto VITE_API_URL não existir, `apiEnabled` é false e os serviços usam os adaptadores locais da demo.
 */
export const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''
export const apiEnabled = API_URL.length > 0

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message = 'Não foi possível concluir agora. Tente novamente em instantes.') {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, init: RequestInit & { timeoutMs?: number } = {}): Promise<T> {
  if (!apiEnabled) throw new ApiError(0, 'API não configurada nesta demonstração.')
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), init.timeoutMs ?? 12_000)
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
      signal: ctrl.signal,
    })
    if (!res.ok) throw new ApiError(res.status)
    return (await res.json()) as T
  } catch (e) {
    if (e instanceof ApiError) throw e
    throw new ApiError(0)
  } finally {
    clearTimeout(timer)
  }
}
