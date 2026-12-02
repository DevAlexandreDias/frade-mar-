import type { Billing } from '../../types'

/**
 * GATEWAY DE PAGAMENTO — interface única para Mercado Pago, Asaas ou o sistema atual da academia.
 *
 * Regras de produção (nunca no frontend):
 *  - preço e total calculados no SERVIDOR a partir do plano/periodicidade;
 *  - checkout hospedado/tokenizado pelo gateway (nenhum número de cartão passa por aqui);
 *  - matrícula só é confirmada por webhook assinado ou consulta à API do gateway;
 *  - chave de idempotência por tentativa.
 */
export type PaymentMethod = 'pix' | 'cartao' | 'recepcao'

export interface CheckoutRequest {
  enrollmentId: string
  planId: string
  billing: Billing
  method: PaymentMethod
}

export interface CheckoutSession {
  id: string
  method: PaymentMethod
  status: 'demo' | 'pending' | 'paid'
  /** URL do checkout hospedado (cartão) */
  redirectUrl?: string
  /** Código Pix copia-e-cola */
  pixCode?: string
}

export interface PaymentGateway {
  readonly name: string
  createCheckout(req: CheckoutRequest): Promise<CheckoutSession>
}

/** Gateway da DEMONSTRAÇÃO: não cobra, não chama serviços externos. */
export const demoGateway: PaymentGateway = {
  name: 'Demonstração (sem cobrança)',
  async createCheckout(req) {
    await new Promise((r) => setTimeout(r, 700))
    return {
      id: `demo-${req.enrollmentId}`,
      method: req.method,
      status: 'demo',
      pixCode: req.method === 'pix' ? 'DEMONSTRACAO-PROFIRE-SEM-VALOR-NAO-PAGAR' : undefined,
    }
  },
}

/**
 * Adaptador real (exemplo): o frontend só pede ao NOSSO backend para criar a cobrança.
 *   export const apiGateway: PaymentGateway = {
 *     name: 'Mercado Pago',
 *     createCheckout: (req) => api<CheckoutSession>('/api/payments/checkout', { method: 'POST', body: JSON.stringify(req) }),
 *   }
 */
export const paymentGateway: PaymentGateway = demoGateway
