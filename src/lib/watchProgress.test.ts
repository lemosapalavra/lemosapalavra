import { describe, expect, it, vi } from "vitest";
vi.mock("@/hooks/useCoins", () => ({ hasClaimed: (key: string) => key === "rewarded" }));
import { getWatchStatus, resumeSeconds } from "./watchProgress";
describe("watch progress", () => {
  it("keeps new covers in color", () => expect(getWatchStatus(undefined, "new")).toEqual({completed:false,pct:0,started:false}));
  it("keeps any interrupted video gray with a red progress indicator", () => {
    const p = {t:0.5,d:100,updated:1};
    expect(getWatchStatus(p, "new")).toEqual({completed:false,pct:1,started:true});
    expect(resumeSeconds(p)).toBe(.5);
    expect(getWatchStatus({...p,t:50},"new").pct).toBe(50);
  });
  it("does not mark near-end video complete until ended", () => expect(getWatchStatus({t:99.9,d:100,updated:1},"new").pct).toBe(99));
  it("recognizes completion and old rewards", () => {
    expect(getWatchStatus({t:100,d:100,updated:1,done:true},"new")).toEqual({completed:true,pct:0,started:true});
    expect(resumeSeconds({t:100,d:100,updated:1,done:true})).toBe(0);
    expect(getWatchStatus(undefined,"rewarded").completed).toBe(true);
  });
});
