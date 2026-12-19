import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useIconVisible } from "@/lib/iconVisibility";
import EventBannerPlane from "@/components/EventBannerPlane";

const homeIcons = [
  { label: "Veja", src: "/veja-flutuante.webp", route: "/lemosplay", x: 50, y: 41 },
  { label: "Ouça", src: "/ouca-flutuante.webp", route: "/musicas", x: 22, y: 53 },
  { label: "Aprenda", src: "/aprenda-flutuante.webp", route: "/atividades", x: 78, y: 53 },
  { label: "Álbum", src: "/album-flutuante.webp", route: "/album", x: 50, y: 65 },
] as const;

export default function Index() {
  const navigate = useNavigate();
  const [videoError, setVideoError] = useState(false);
  const dedicatoryVisible = useIconVisible("dedicatoria");

  return (
    <main className="lemos-home-viewport" style={{ position: "relative", isolation: "isolate", width: "100%", height: "100dvh", overflow: "hidden", backgroundColor: "var(--lemos-scenery-base)" }}>
      {/* Único fundo da página. Nenhuma outra imagem de cenário é montada. */}
      <img className="lemos-scenery" src="/pagina-inicial-nova.webp" fetchPriority="high" decoding="async" alt="" aria-hidden="true" draggable={false}
        style={{ position: "absolute", inset: 0, zIndex: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", opacity: 0.3 }} />
      <h1 className="sr-only">Lemos a Palavra — página inicial</h1>

      {/* Botões verdadeiros, separados da imagem e acima do fundo. */}
      <section aria-label="Escolha sua atividade" style={{ position: "absolute", inset: 0, zIndex: 30, pointerEvents: "none" }}>
        {homeIcons.map(({ label, src, route, x, y }, index) => (
          <button key={label} type="button" onClick={() => navigate(route)}
            aria-label={`Abrir ${label}`} title={`Abrir ${label}`}
            className="lemos-home-orbit-button lemos-unified-orbit-button"
            style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)", width: "clamp(76px, 25vw, 125px)", height: "clamp(76px, 25vw, 125px)", padding: 0, border: 0, borderRadius: "50%", background: "transparent", cursor: "pointer", pointerEvents: "auto", touchAction: "manipulation" }}>
            <img src={src} alt={label} draggable={false} loading="eager" decoding="async" className="lemos-home-orbit-image lemos-unified-orbit-image"
              style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", filter: "drop-shadow(0 0 15px rgba(255,210,55,.95))", animationDelay: `${index * -.7}s` }} />
          </button>
        ))}
      </section>

      {dedicatoryVisible && (
        <Dialog.Root onOpenChange={() => setVideoError(false)}>
          <Dialog.Trigger asChild>
            <button type="button" aria-label="Assistir Nossa História" title="Nossa História"
          className="lemos-home-dedication transition-transform duration-200 hover:scale-110 active:scale-95"
          style={{ position: "absolute", right: 8, bottom: "calc(86px + env(safe-area-inset-bottom, 0px))", zIndex: 90, width: 80, height: 80, padding: 0, background: "transparent", border: 0, cursor: "pointer", filter: "drop-shadow(0 0 22px #ffdb58) drop-shadow(0 0 12px #fff2a3)" }}>
          <img src="/images/nossa-historia.webp" alt="Nossa História — Um Testemunho de Fé" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[10000] bg-black" />
            <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-[10001] flex flex-col bg-black text-white" style={{ paddingTop: "env(safe-area-inset-top, 0px)", paddingBottom: "env(safe-area-inset-bottom, 0px)", paddingLeft: "env(safe-area-inset-left, 0px)", paddingRight: "env(safe-area-inset-right, 0px)" }}>
              <header className="flex shrink-0 items-center justify-between gap-3 px-4 py-2">
                <Dialog.Title className="text-lg font-semibold text-amber-300">Nossa História — Um Testemunho de Fé</Dialog.Title>
                <Dialog.Close asChild>
                  <button type="button" aria-label="Fechar vídeo" title="Fechar vídeo" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-amber-300 text-amber-300 hover:bg-amber-300/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200">
                    <X className="h-6 w-6" aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </header>
              <div className="relative flex min-h-0 flex-1 items-center justify-center">
                <video className="h-full w-full object-contain" style={{ maxHeight: "100%", maxWidth: "100%" }} src="/institucional/Nossa%20Hist%C3%B3ria.mp4" poster="/institucional/capa-nossa-historia.webp" controls autoPlay playsInline preload="metadata" onError={() => setVideoError(true)} aria-label="Nossa História — vídeo institucional" />
                {videoError && <p role="alert" className="absolute inset-x-4 top-1/2 rounded-lg bg-black/90 p-4 text-center">Não foi possível reproduzir o vídeo. Feche e tente novamente.</p>}
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
      <EventBannerPlane showInvitation />
      <style>{`
        @keyframes lemosPlaneInvitationGlow { 0%,100% { box-shadow: 0 0 7px #ffd45b; } 50% { box-shadow: 0 0 18px #ffd700, 0 0 6px #fff4b0; } }
        .lemos-plane-invitation span { animation: lemosPlaneInvitationGlow 2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .lemos-plane-invitation span { animation: none; box-shadow: 0 0 8px #ffd45b; } }
        .lemos-tab-hidden .lemos-plane-invitation span { animation-play-state: paused; }
        @keyframes lemosHomeFloat { 0%,100% { translate: 0 0; } 50% { translate: 0 -8px; } }
        @keyframes lemosDedicationPulse { 0%,100% { scale: 1; filter: brightness(1.15) drop-shadow(0 0 12px #ffd700) drop-shadow(0 0 8px #fff4a3); } 50% { scale: 1.14; filter: brightness(1.5) drop-shadow(0 0 28px #ffdf45) drop-shadow(0 0 16px #fff9d0); } }
        .lemos-home-dedication { animation: lemosDedicationPulse 1.8s ease-in-out infinite; }
        .lemos-home-orbit-image { animation: lemosHomeFloat 3.6s ease-in-out infinite; }
        .lemos-home-orbit-button:hover .lemos-home-orbit-image, .lemos-home-orbit-button:focus-visible .lemos-home-orbit-image { filter: drop-shadow(0 0 25px #ffe16c) brightness(1.25) !important; }
        .lemos-home-orbit-button:active { scale: 1.08; }

        @media (prefers-reduced-motion: reduce) { .lemos-home-orbit-image, .lemos-home-dedication { animation: none; } }
      `}</style>
    </main>
  );
}
