import { FunctionsFetchError, FunctionsHttpError, FunctionsRelayError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

const SESSION_ERROR = "Sua sessão expirou. Entre novamente para continuar.";

export async function deleteErrorMessage(error: unknown): Promise<string> {
  if (error instanceof FunctionsHttpError) {
    try {
      const body = await error.context.json() as { error?: string };
      if (body.error) return body.error;
    } catch { /* Use the status-specific message below. */ }
    if (error.context.status === 401) return SESSION_ERROR;
    if (error.context.status === 403) return "Você não tem permissão para excluir esta conta.";
    if (error.context.status === 404) return "A função de exclusão ou o usuário não foi encontrado. Atualize a lista.";
  }
  if (error instanceof FunctionsFetchError) return "Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.";
  if (error instanceof FunctionsRelayError) return "O servidor não conseguiu acessar a função de exclusão. Tente novamente.";
  return error instanceof Error ? error.message : "Não foi possível confirmar a exclusão. Atualize a lista e tente novamente.";
}

async function refreshSession() {
  const { data: refreshed, error } = await supabase.auth.refreshSession();
  if (error || !refreshed.session) throw new Error(SESSION_ERROR);
}

export async function deleteMemberAccount(targetUser: string): Promise<void> {
  const { data: current, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !current.session) throw new Error(SESSION_ERROR);

  // Avoid unnecessary refresh-token rotation. Refresh near expiry, and retry
  // once when the server rejects a token that appeared valid locally.
  const expiresAt = current.session.expires_at;
  if (!expiresAt || expiresAt * 1000 <= Date.now() + 60_000) await refreshSession();

  const invoke = () => supabase.functions.invoke("admin-delete-user", { body: { target_user: targetUser } });
  let result = await invoke();
  if (result.error instanceof FunctionsHttpError && result.error.context.status === 401) {
    await refreshSession();
    result = await invoke();
  }
  if (result.error) throw result.error;
  if (!result.data?.ok) throw new Error("O servidor não confirmou a exclusão. Atualize a lista e tente novamente.");
}
