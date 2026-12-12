import { beforeEach, describe, expect, it, vi } from "vitest";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { deleteErrorMessage, deleteMemberAccount } from "@/lib/adminDeleteUser";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  refreshSession: vi.fn(),
  invoke: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getSession: mocks.getSession, refreshSession: mocks.refreshSession },
    functions: { invoke: mocks.invoke },
  },
}));

const validSession = { expires_at: Math.floor((Date.now() + 3_600_000) / 1000) };
const expiredSession = { expires_at: Math.floor((Date.now() - 1_000) / 1000) };

beforeEach(() => {
  vi.resetAllMocks();
  mocks.refreshSession.mockResolvedValue({ data: { session: validSession }, error: null });
  mocks.invoke.mockResolvedValue({ data: { ok: true }, error: null });
});

describe("admin user deletion session handling", () => {
  it("uses a valid session without rotating its refresh token", async () => {
    mocks.getSession.mockResolvedValue({ data: { session: validSession }, error: null });
    await deleteMemberAccount("target-id");
    expect(mocks.refreshSession).not.toHaveBeenCalled();
    expect(mocks.invoke).toHaveBeenCalledWith("admin-delete-user", { body: { target_user: "target-id" } });
  });

  it("refreshes an expired session before invoking the function", async () => {
    mocks.getSession.mockResolvedValue({ data: { session: expiredSession }, error: null });
    await deleteMemberAccount("target-id");
    expect(mocks.refreshSession).toHaveBeenCalledTimes(1);
    expect(mocks.invoke).toHaveBeenCalledTimes(1);
  });

  it("refreshes and retries once after a server session rejection", async () => {
    mocks.getSession.mockResolvedValue({ data: { session: validSession }, error: null });
    mocks.invoke
      .mockResolvedValueOnce({ data: null, error: new FunctionsHttpError(Response.json({ error: "expired" }, { status: 401 })) })
      .mockResolvedValueOnce({ data: { ok: true }, error: null });
    await deleteMemberAccount("target-id");
    expect(mocks.refreshSession).toHaveBeenCalledTimes(1);
    expect(mocks.invoke).toHaveBeenCalledTimes(2);
  });

  it("does not invoke deletion when session renewal fails", async () => {
    mocks.getSession.mockResolvedValue({ data: { session: expiredSession }, error: null });
    mocks.refreshSession.mockResolvedValue({ data: { session: null }, error: new Error("invalid refresh token") });
    await expect(deleteMemberAccount("target-id")).rejects.toThrow("Sua sessão expirou. Entre novamente para continuar.");
    expect(mocks.invoke).not.toHaveBeenCalled();
  });

  it("preserves the specific error returned by the server", async () => {
    const error = new FunctionsHttpError(Response.json({ error: "Contas administrativas estão protegidas contra exclusão." }, { status: 403 }));
    await expect(deleteErrorMessage(error)).resolves.toBe("Contas administrativas estão protegidas contra exclusão.");
  });
});
