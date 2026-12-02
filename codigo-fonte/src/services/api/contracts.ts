/**
 * CONTRATOS DA API — referência para o backend Python/FastAPI + PostgreSQL.
 * Cada rota marcada [auth:papel] exige sessão válida e autorização VERIFICADA NO SERVIDOR.
 *
 * Público
 *   GET  /api/site/content            → textos, aviso, modo de preço
 *   GET  /api/site/hours              → WeeklyHours (com feriados)
 *   GET  /api/modalities              → Modality[] (apenas ativas)
 *   GET  /api/plans                   → Plan[] (apenas ativos; preço calculado no servidor)
 *   GET  /api/trial/availability?modality=&from=&to=  → horários livres reais
 *   POST /api/trial/bookings          → cria pré-agendamento (Turnstile + rate limit)
 *   POST /api/leads                   → PRO MATCH, contato, calculadora (minimização LGPD)
 *   POST /api/enrollments             → inicia matrícula; retorna { enrollmentId }
 *   POST /api/payments/checkout       → cria cobrança no gateway (Mercado Pago/Asaas) e retorna URL/QR
 *   POST /api/webhooks/payments       → confirmação ASSINADA do gateway (idempotente)
 *   POST /api/chat                    → FIRE ASSIST com LLM (opcional; chave só no servidor)
 *
 * Aluno  [auth:aluno — sempre filtrado por student_id da sessão, nunca do corpo]
 *   GET  /api/me, /api/me/workouts, /api/me/logs, /api/me/measurements, /api/me/payments
 *   POST /api/me/logs                 → registro de cargas
 *   GET/POST /api/me/messages         → conversa com a recepção
 *   PATCH /api/me/preferences         → notificações, ranking público
 *
 * Painel  [auth:recepcao|professor|admin + MFA para admin]
 *   GET/PATCH /api/admin/leads/:id    → CRM (etapas)
 *   CRUD /api/admin/plans, /modalities, /teachers, /hours, /content
 *   CRUD /api/admin/students/:id/workouts   [professor|admin]
 *   GET  /api/admin/reports/:type.csv        (CSV com proteção contra injeção de fórmulas)
 *
 * Tabelas sugeridas (PostgreSQL): users, roles, students, teachers, modalities, class_slots,
 * plans, plan_prices, enrollments, payments, payment_events, leads, lead_events, trial_bookings,
 * workouts, workout_exercises, set_logs, measurements, achievements, student_achievements,
 * messages, site_content, special_days, audit_log, access_log (Marco Civil, 6 meses).
 */
export {}
