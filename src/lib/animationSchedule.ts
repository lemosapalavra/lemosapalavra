import { useEffect, useState } from "react";
export const animationIds = ["14bis", "train", "kart"] as const;
export type AnimationId = typeof animationIds[number];
export type AnimationSchedule = { enabled: boolean; start: string; end: string; invitation?: boolean };
export type AnimationSchedules = Partial<Record<AnimationId, AnimationSchedule>>;
const KEY = "lemos_animation_schedule_v1";
export const SCHEDULE_EVENT = "lemos_animation_schedule_change";
export function loadAnimationSchedules(): AnimationSchedules {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { return {}; }
}
export function saveAnimationSchedules(value: AnimationSchedules) {
  localStorage.setItem(KEY, JSON.stringify(value));
  window.dispatchEvent(new Event(SCHEDULE_EVENT));
}
export function animationScheduled(id: string, now = new Date()): boolean | undefined {
  if (!animationIds.includes(id as AnimationId)) return undefined;
  const cfg = loadAnimationSchedules()[id as AnimationId];
  if (!cfg) return undefined;
  const day = [now.getFullYear(), String(now.getMonth()+1).padStart(2,"0"), String(now.getDate()).padStart(2,"0")].join("-");
  return cfg.enabled && (!cfg.start || day >= cfg.start) && (!cfg.end || day <= cfg.end);
}

export function useActiveAnimationTheme(): AnimationId | null {
  const resolve = () => {
    for (const id of ["kart", "train", "14bis"] as const) {
      if (animationScheduled(id) === true) return id;
    }
    return animationScheduled("14bis") === undefined ? "14bis" : null;
  };
  const [active, setActive] = useState(resolve);
  useEffect(() => {
    const refresh = () => setActive(resolve());
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener(SCHEDULE_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => { clearInterval(timer); window.removeEventListener(SCHEDULE_EVENT, refresh); window.removeEventListener("storage", refresh); };
  }, []);
  return active;
}
