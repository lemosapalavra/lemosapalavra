import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";


// Efeito sonoro global para interações, inclusive login e cadastro.
// Usa um único AudioContext e respeita a preferência por movimento reduzido.
const installInteractionSounds = () => {
  let context: AudioContext | null = null;
  let lastHover = 0;
  let lastClick = 0;
  let lastHoverTarget: Element | null = null;
  const selector = 'button, a[href], [role="button"], [role="link"], input:not([type="hidden"]), select, textarea, [role="checkbox"], [role="radio"], [role="tab"], [data-click-sound]';
  const sound = (hover: boolean) => {
    try {
      context ??= new AudioContext();
      if (context.state === "suspended") void context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(hover ? 590 : 760, now);
      oscillator.frequency.exponentialRampToValueAtTime(hover ? 520 : 540, now + 0.065);
      gain.gain.setValueAtTime(hover ? 0.018 : 0.042, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.09);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    } catch { /* Som indisponível neste dispositivo. */ }
  };
  document.addEventListener("pointerdown", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const interactive = target.closest(selector);
    if (!interactive || interactive.matches(":disabled, [aria-disabled='true']")) return;
    const now = Date.now();
    if (now - lastClick < 65) return;
    lastClick = now;
    sound(false);
  }, { capture: true, passive: true });
  document.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const interactive = target.closest(selector);
    if (!interactive || interactive.matches(":disabled, [aria-disabled='true']")) return;
    if (interactive === lastHoverTarget) return;
    lastHoverTarget = interactive;
    const now = Date.now();
    if (now - lastHover < 110) return;
    lastHover = now;
    sound(true);
  }, { passive: true });
  document.addEventListener("pointerout", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const interactive = target.closest(selector);
    if (interactive && !(event.relatedTarget instanceof Node && interactive.contains(event.relatedTarget))) {
      if (lastHoverTarget === interactive) lastHoverTarget = null;
    }
  }, { passive: true });
  document.addEventListener("keydown", (event) => {
    if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
    const target = event.target;
    if (!(target instanceof Element) || target.matches("input, textarea, select")) return;
    if (target.closest(selector)) sound(false);
  }, { capture: true });
};

installInteractionSounds();

 // Proteção de conteúdo público; não é DRM. Preserva edição e jogos.
const installContentProtection = () => {
  const editable = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]';
  const isEditable = (target: EventTarget | null) =>
    target instanceof Element && Boolean(target.closest(editable));
  const style = document.createElement("style");
  style.id = "lemos-content-protection";
  style.textContent = `
    body { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
    body input, body textarea, body select, body [contenteditable]:not([contenteditable="false"]), body [role="textbox"] {
      -webkit-user-select: text; user-select: text; -webkit-touch-callout: default;
    }
    body img { -webkit-user-drag: none; }
  `;
  document.head.appendChild(style);
  for (const type of ["copy", "cut", "paste", "contextmenu"] as const) {
    document.addEventListener(type, (event) => {
      if (!isEditable(event.target)) event.preventDefault();
    }, { capture: true });
  }
  document.addEventListener("keydown", (event) => {
    if (!(event.ctrlKey || event.metaKey) || isEditable(event.target)) return;
    if (["c", "v", "x", "a"].includes(event.key.toLowerCase())) event.preventDefault();
  }, { capture: true });
  document.addEventListener("dragstart", (event) => {
    const target = event.target;
    // Mantém peças arrastáveis de jogos e outros controles explícitos.
    if (target instanceof Element && target.closest("img") &&
        !target.closest('[draggable="true"]') && !isEditable(target)) {
      event.preventDefault();
    }
  }, { capture: true });
};
installContentProtection();

// Suspende somente animações decorativas contínuas quando a aba está oculta.
const syncAnimationVisibility = () => {
  document.documentElement.classList.toggle("lemos-tab-hidden", document.hidden);
};
document.addEventListener("visibilitychange", syncAnimationVisibility);
syncAnimationVisibility();



createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);


// Retira a transição de abertura assim que a interface React estiver pronta.
const dismissLaunch = () => {
  const splash = document.getElementById("lemos-launch");
  if (!splash) return;
  splash.style.opacity = "0";
  splash.style.pointerEvents = "none";
  window.setTimeout(() => splash.remove(), 450);
};
window.requestAnimationFrame(() => window.requestAnimationFrame(dismissLaunch));
window.setTimeout(dismissLaunch, 8000);
