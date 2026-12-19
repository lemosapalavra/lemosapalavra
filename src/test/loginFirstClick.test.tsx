import { render, fireEvent, screen, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Login from "@/pages/Login";

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithOAuth: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));
vi.mock("@/components/InstallShortcut", () => ({ default: () => null }));
vi.mock("@/hooks/use-toast", () => ({ toast: vi.fn() }));

describe("Primeiro toque no login Google", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.getSession.mockImplementation(() => new Promise(() => {}));
    auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
    auth.signInWithOAuth.mockImplementation(() => new Promise(() => {}));
  });
  afterEach(cleanup);

  it("permite o primeiro clique mesmo com a sessão inicial ainda pendente", () => {
    render(<MemoryRouter><Login /></MemoryRouter>);
    const button = screen.getByRole("button", { name: "Entrar com Google" });
    expect(button).toBeEnabled();
    fireEvent.click(button);
    expect(auth.signInWithOAuth).toHaveBeenCalledExactlyOnceWith({
      provider: "google",
      options: { redirectTo: window.location.origin + "/auth/callback", skipBrowserRedirect: true },
    });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(auth.signInWithOAuth).toHaveBeenCalledTimes(1);
  });

  it("libera uma nova tentativa se o provedor retornar erro", async () => {
    auth.signInWithOAuth.mockResolvedValueOnce({ data: { url: null }, error: new Error("Falha de teste") });
    render(<MemoryRouter><Login /></MemoryRouter>);
    const button = screen.getByRole("button", { name: "Entrar com Google" });
    fireEvent.click(button);
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);
    expect(auth.signInWithOAuth).toHaveBeenCalledTimes(2);
  });
});
