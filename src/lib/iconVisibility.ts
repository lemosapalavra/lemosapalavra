import { animationScheduled, SCHEDULE_EVENT } from "@/lib/animationSchedule";
import { useEffect, useState } from "react";

/** Ícones fixos do site que o administrador pode ligar/desligar. */
export const SITE_ICONS = [
  { id: "lia", title: "Mascote LIA" },
  { id: "usuario", title: "Ícone do usuário" },
  { id: "dedicatoria", title: "Dedicatória" },
  { id: "atalho", title: "Baixar atalho" },
  { id: "14bis", title: "14 Bis voando" },
  { id: "kart", title: "Kartzinho" },
];

const KEY = "lemos_icon_visibility_v7";
const PREVIOUS_KEY = "lemos_icon_visibility_v6";
const EVT = "lemos_icon_visibility_change";

export function loadHiddenIcons(): string[] {
  const defaults = ["kart"];
  // Recupera LIA, usuário e dedicatória após configurações antigas de visibilidade.
  try {
    const current = localStorage.getItem(KEY);
    const raw = current ?? localStorage.getItem(PREVIOUS_KEY);
    if (!raw) return defaults;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string" && !["lia", "usuario", "dedicatoria", "atalho"].includes(id) && (current !== null || id !== "14bis")) : defaults;
  } catch { return defaults; }
}

export function setIconHidden(id: string, hidden: boolean) {
  const cur = new Set(loadHiddenIcons());
  if (["lia", "usuario", "dedicatoria", "atalho"].includes(id)) hidden = false;
  hidden ? cur.add(id) : cur.delete(id);
  localStorage.setItem(KEY, JSON.stringify([...cur]));
  window.dispatchEvent(new Event(EVT));
}

export function useIconVisible(id: string) {
  const [visible, setVisible] = useState(() => (animationScheduled(id) ?? true) && !loadHiddenIcons().includes(id));
  useEffect(() => {
    const h = () => setVisible((animationScheduled(id) ?? true) && !loadHiddenIcons().includes(id));
    const timer = window.setInterval(h, 15000);
    window.addEventListener(SCHEDULE_EVENT, h);
    window.addEventListener(EVT, h);
    window.addEventListener("storage", h);
    return () => { clearInterval(timer); window.removeEventListener(SCHEDULE_EVENT, h); window.removeEventListener(EVT, h); window.removeEventListener("storage", h); };
  }, [id]);
  return visible;
}
