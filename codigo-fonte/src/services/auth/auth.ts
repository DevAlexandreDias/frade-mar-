import { usePersistentState } from '../../lib/storage'

/**
 * AUTENTICAÇÃO — DEMONSTRAÇÃO
 * ⚠️ O "login" abaixo só troca de tela. Ele NÃO protege nada: qualquer pessoa pode abrir as
 * rotas do Hub e do Painel, e todos os dados exibidos são fictícios ou do próprio navegador.
 *
 * Produção (obrigatório antes de usar dados reais):
 *  - provedor de identidade (ex.: FastAPI + Authlib/OIDC, ou Supabase Auth/Keycloak);
 *  - sessão em cookie HttpOnly/Secure/SameSite; nada de token em localStorage;
 *  - autorização por papel verificada NO SERVIDOR em cada rota (aluno, professor, recepção, admin);
 *  - MFA obrigatório para admin; rate limit e bloqueio progressivo no login.
 */
export type Role = 'aluno' | 'admin'

export interface AuthProvider {
  signIn(role: Role): Promise<void>
  signOut(): Promise<void>
}

export function useDemoSession() {
  const [session, setSession] = usePersistentState<{ role: Role; at: string } | null>('demo-session', null)
  return {
    session,
    signIn: (role: Role) => setSession({ role, at: new Date().toISOString() }),
    signOut: () => setSession(null),
  }
}
