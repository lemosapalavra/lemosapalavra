import { hasClaimed } from "@/hooks/useCoins";

export type VideoPosition = { t: number; d: number; updated: number; done?: boolean };
export type ProgressMap = Record<string, VideoPosition>;
export function readPositions(key: string): ProgressMap {
  try { return JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch { return {}; }
}
export function savePositions(key: string, data: ProgressMap) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
}
export function getWatchStatus(p: VideoPosition | undefined, rewardKey: string, legacyViewed = false) {
  const valid = !!p && Number.isFinite(p.t) && Number.isFinite(p.d) && p.d > 0 && p.t > 0;
  const completed = !!p?.done || ((legacyViewed || hasClaimed(rewardKey)) && (!valid || p!.t / p!.d >= .95));
  const pct = valid && !completed ? Math.max(1, Math.min(99, Math.round(100 * p!.t / p!.d))) : 0;
  return { completed, pct, started: completed || pct > 0 };
}
export function resumeSeconds(p?: VideoPosition) {
  return p && !p.done && Number.isFinite(p.t) && Number.isFinite(p.d) && p.t > 0 && p.t < p.d ? p.t : 0;
}
