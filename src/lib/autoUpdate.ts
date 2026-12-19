/**
 * Auto-atualização: garante que o usuário sempre veja a última versão do site.
 *
 * Estratégia: lê o index.html do servidor (sem cache) e compara o hash do
 * bundle principal com o que está carregado. Se mudou, recarrega a página
 * uma única vez (evita loop com uma trava em sessionStorage).
 */

const RELOAD_FLAG = "lemos_auto_reload_at";
const CHECK_INTERVAL = 30 * 60 * 1000; // 30 minutos

async function fetchCurrentBuildId(): Promise<string | null> {
  try {
    const res = await fetch(`/?_v=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return null;
    const html = await res.text();
    const parsed = new DOMParser().parseFromString(html, "text/html");
    const matches = Array.from(parsed.querySelectorAll<HTMLScriptElement>('script[type="module"][src]')).map(s => s.getAttribute("src") || "").filter(u => u.includes("/assets/"));
    if (!matches.length) return null;
    return matches.sort().join("|");
  } catch {
    return null;
  }
}

function loadedBuildId(): string {
  const urls: string[] = [];
  document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]').forEach((s) => {
    const u = s.getAttribute("src") || "";
    if (u.includes("/assets/")) urls.push(u);
  });
  return urls.sort().join("|");
}

async function clearCaches() {
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update().catch(() => {})));
    }
  } catch {
    /* ignore */
  }
}

/** Não interrompe o usuário: vídeo/áudio tocando, tela cheia ou modal aberto. */
function isBusy(): boolean {
  // Nunca recarregue durante um fluxo de acesso ou retorno de autenticação.
  if (/^\/(?:login(?:-sms)?|auth\/callback)\/?$/.test(window.location.pathname)) return true;
  if (document.fullscreenElement || document.querySelector('[role="dialog"][aria-modal="true"]')) return true;
  const media = Array.from(document.querySelectorAll<HTMLMediaElement>("video, audio"));
  if (media.some((m) => !m.paused && !m.ended)) return true;
  // Qualquer player em iframe com tela cheia habilitada não pode ser interrompido.
  if (document.querySelector('iframe[allow*="fullscreen"], iframe[allowfullscreen]')) return true;
  return false;
}

/** A aba está escondida? Lida a cada checagem: o valor muda enquanto a função roda. */
function isTabHidden(): boolean {
  return document.visibilityState === "hidden";
}

async function checkForUpdate() {
  if (isTabHidden()) return;
  if (isBusy()) return;
  const current = loadedBuildId();
  if (!current) return;
  const remote = await fetchCurrentBuildId();
  if (!remote || remote === current || isBusy() || isTabHidden()) return;

  // trava anti-loop: no máximo um reload automático por sessão
  if (sessionStorage.getItem(RELOAD_FLAG)) return;
  sessionStorage.setItem(RELOAD_FLAG, String(Date.now()));

  await clearCaches();
  if (isBusy() || isTabHidden()) { sessionStorage.removeItem(RELOAD_FLAG); return; }
  window.location.reload();
}


/** Inicia o monitoramento de novas versões. Retorna função de limpeza. */
export function startAutoUpdate(): () => void {
  if (import.meta.env.DEV) return () => {};

  // Adia a verificação para não competir com o carregamento inicial.
  let lastCheck = 0;
  let running = false;
  const run = async () => {
    if (running || Date.now() - lastCheck < 60_000 || document.visibilityState === "hidden" || isBusy()) return;
    running = true;
    lastCheck = Date.now();
    try { await checkForUpdate(); } finally { running = false; }
  };
  const initial = window.setTimeout(run, 15_000);
  const onVisible = () => {
    if (document.visibilityState === "visible") void run();
  };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("focus", onVisible);
  const id = window.setInterval(run, CHECK_INTERVAL);

  return () => {
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("focus", onVisible);
    window.clearInterval(id);
    window.clearTimeout(initial);
  };
}
