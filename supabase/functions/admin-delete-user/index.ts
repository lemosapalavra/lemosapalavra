import { createClient } from "npm:@supabase/supabase-js@2.110.8";
import { corsHeaders } from "npm:@supabase/supabase-js@2.110.8/cors";
import { z } from "npm:zod@3.25.76";

const OWNER_EMAIL = "marcelloborbas@gmail.com";
const BodySchema = z.object({ target_user: z.string().uuid() }).strict();

const reply = (status: number, body: object) =>
  Response.json(body, { status, headers: corsHeaders });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return reply(405, { error: "Método inválido.", code: "METHOD_NOT_ALLOWED" });
  }

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) {
      return reply(500, { error: "Configuração incompleta do servidor.", code: "SERVER_CONFIG" });
    }

    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return reply(401, { error: "Sua sessão expirou. Entre novamente para continuar.", code: "SESSION_EXPIRED" });
    }

    // Authorization is evaluated with the caller's identity, never with the
    // service role. The privileged client is created only after this check.
    const caller = createClient(url, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await caller.auth.getUser();
    if (authError || !user) {
      return reply(401, { error: "Sua sessão expirou. Entre novamente para continuar.", code: "SESSION_EXPIRED" });
    }

    const { data: allowed, error: roleError } = await caller.rpc("is_admin", { _uid: user.id });
    if (roleError) {
      console.error("admin-delete-user: caller authorization check failed", { code: roleError.code });
      return reply(500, { error: "Não foi possível validar a permissão administrativa.", code: "AUTHORIZATION_CHECK_FAILED" });
    }
    if (!allowed || user.email?.trim().toLowerCase() !== OWNER_EMAIL) {
      return reply(403, { error: "Somente o administrador principal pode excluir usuários.", code: "ADMIN_REQUIRED" });
    }

    let input: unknown;
    try {
      input = await req.json();
    } catch {
      return reply(400, { error: "Envie um usuário válido para exclusão.", code: "INVALID_INPUT" });
    }
    const parsed = BodySchema.safeParse(input);
    if (!parsed.success) {
      return reply(400, {
        error: "Envie um usuário válido para exclusão.",
        code: "INVALID_INPUT",
        fields: parsed.error.flatten().fieldErrors,
      });
    }
    const targetUser = parsed.data.target_user;
    if (targetUser === user.id) {
      return reply(403, { error: "A conta do administrador conectado está protegida.", code: "ACCOUNT_PROTECTED" });
    }

    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: target, error: lookupError } = await admin.auth.admin.getUserById(targetUser);
    if (lookupError || !target.user) {
      const notFound = lookupError && "status" in lookupError && lookupError.status === 404;
      if (!notFound && lookupError) {
        console.error("admin-delete-user: target lookup failed", { code: lookupError.code });
      }
      return reply(notFound ? 404 : 500, {
        error: notFound ? "Usuário não encontrado. Atualize a lista." : "Não foi possível consultar o usuário.",
        code: notFound ? "USER_NOT_FOUND" : "USER_LOOKUP_FAILED",
      });
    }

    const { data: protectedRole, error: targetRoleError } = await admin.rpc("is_admin", { _uid: targetUser });
    if (targetRoleError) {
      console.error("admin-delete-user: target authorization check failed", { code: targetRoleError.code });
      return reply(500, { error: "Não foi possível validar a proteção da conta.", code: "TARGET_CHECK_FAILED" });
    }
    if (protectedRole || target.user.email?.trim().toLowerCase() === OWNER_EMAIL) {
      return reply(403, { error: "Contas administrativas estão protegidas contra exclusão.", code: "ACCOUNT_PROTECTED" });
    }

    const { error: deleteError } = await admin.auth.admin.deleteUser(targetUser);
    if (deleteError) {
      console.error("admin-delete-user: delete failed", { code: deleteError.code });
      return reply(409, {
        error: "Não foi possível excluir a conta porque existem registros vinculados ou uma restrição no servidor.",
        code: "DELETE_FAILED",
      });
    }
    return reply(200, { ok: true });
  } catch (error) {
    console.error("admin-delete-user: unexpected failure", error instanceof Error ? error.name : "unknown");
    return reply(500, { error: "Não foi possível concluir a exclusão.", code: "INTERNAL_ERROR" });
  }
});
