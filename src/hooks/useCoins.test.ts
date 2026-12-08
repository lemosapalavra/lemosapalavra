import { beforeEach, describe, expect, it, vi } from "vitest";
import { addCoins, spendCoins, awardOnce, awardProgress, ensureInitialCoins } from "./useCoins";
vi.mock("sonner", () => ({toast:{success:vi.fn()}}));
const balance = () => JSON.parse(localStorage.getItem("lemos_user") || "{}").coins;
beforeEach(() => { localStorage.clear(); ensureInitialCoins(); });
describe("Carteira de moedinhas", () => {
  it("não concede prêmio antes da conclusão", () => {
    expect(awardProgress("quiz",5,false)).toBe(false);
    expect(balance()).toBe(15);
  });
  it("concede uma única recompensa", () => {
    expect(awardOnce("video",3)).toBe(true);
    expect(awardOnce("video",3)).toBe(false);
    expect(balance()).toBe(18);
  });
  it("preserva crédito parcial anterior", () => {
    localStorage.setItem("lemos_reward_claims", JSON.stringify({quiz:2}));
    expect(awardProgress("quiz",5,true)).toBe(true);
    expect(awardProgress("quiz",5,true)).toBe(false);
    expect(balance()).toBe(18);
  });
  it("rejeita valores inválidos e saldo insuficiente", () => {
    for (const n of [-1,0,NaN,Infinity,1.5]) {
      addCoins(n);
      expect(spendCoins(n)).toBe(false);
      expect(awardOnce("invalid",n)).toBe(false);
    }
    expect(spendCoins(16)).toBe(false);
    expect(balance()).toBe(15);
    expect(spendCoins(3)).toBe(true);
    expect(balance()).toBe(12);
  });
});
