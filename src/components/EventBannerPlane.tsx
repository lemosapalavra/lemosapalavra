import { supabase } from "@/integrations/supabase/client";
import { loadAnimationSchedules, SCHEDULE_EVENT, useActiveAnimationTheme } from "@/lib/animationSchedule";
import { recordVideoAudience } from "@/lib/videoAudience";
import { awardOnce } from "@/hooks/useCoins";
import { COINS } from "@/data/coinRewards";
import { useIconVisible } from "@/lib/iconVisibility";
import { useEffect, useState } from "react";
import { loadEventBanner, isBannerActive, type EventBannerConfig } from "@/data/eventBannerConfig";
import { Button } from "@/components/ui/button";
import { createPortal } from "react-dom";
import VideoSideActions from "@/components/VideoSideActions";

/**
 * Aviãozinhos animados alternando direções:
 *  1) RTL (direita → esquerda), 2) LTR (esquerda → direita), e repete.
 * Som curto de clique ao interagir; rastro de fumaça durante o voo.
 * O texto sazonal (ex.: "Dia dos Pais") aparece sobre a faixa, em azul,
 * sem recipiente, e é clicável para abrir o vídeo configurado.
 */
export default function EventBannerPlane({ isAuthenticated = false, showInvitation = false }: { isAuthenticated?: boolean; showInvitation?: boolean }) {
  const [cfg, setCfg] = useState<EventBannerConfig>(() => loadEventBanner());
  const [dir, setDir] = useState<"rtl" | "ltr">("rtl");
  const [flying, setFlying] = useState(true);
  const [open, setOpen] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const iconVisible = useIconVisible("14bis");
  const activeTheme = useActiveAnimationTheme();
  const [christmasActive, setChristmasActive] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    const refresh = async () => { try { const {data:t,error} = await (supabase as any).from("seasonal_theme").select("enabled,starts,ends").eq("id",1).single(); if(error || !t) throw error; const day = new Intl.DateTimeFormat("sv-SE", {timeZone:"America/Sao_Paulo"}).format(new Date()); if(alive) setChristmasActive(t.enabled && day >= t.starts && day <= t.ends); } catch { /* preserve last known state */ } };
    void refresh(); const timer = setInterval(refresh, 15000); window.addEventListener("lemos:seasonal", refresh);
    return () => { alive = false; clearInterval(timer); window.removeEventListener("lemos:seasonal", refresh); };
  }, []);
  const planeVisible = activeTheme === "14bis" && christmasActive === false && (loadAnimationSchedules()["14bis"]?.enabled === true);

  useEffect(() => {
    const h = () => setCfg(loadEventBanner());
    window.addEventListener("lemos_event_banner_change", h);
    window.addEventListener("storage", h);
    window.addEventListener(SCHEDULE_EVENT, h);
    return () => {
      window.removeEventListener("lemos_event_banner_change", h);
      window.removeEventListener("storage", h);
      window.removeEventListener(SCHEDULE_EVENT, h);
    };
  }, []);

  // Ciclo: 14s voando + 2s pausa, depois inverte a direção
  useEffect(() => {
    if (!planeVisible || !planeVisible) return;
    let t2: any;
    const t1 = setInterval(() => {
      setFlying(false);
      t2 = setTimeout(() => {
        setDir((d) => (d === "rtl" ? "ltr" : "rtl"));
        setFlying(true);
      }, 2000);
    }, 16000);
    return () => { clearInterval(t1); clearTimeout(t2); };
  }, [cfg, planeVisible]);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add("lemos-video-playing");
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", escape);
    return () => { document.body.classList.remove("lemos-video-playing"); document.body.style.overflow = previous; window.removeEventListener("keydown", escape); };
  }, [open]);

  if (!open && (!planeVisible || !isBannerActive(cfg))) return null;

  const videoUrl = loadAnimationSchedules()["14bis"]?.videoUrl || "/Aben%C3%A7oado.mp4";
  const handleClick = () => { void recordVideoAudience("Abençoado","Aviãozinho","aberto"); setVideoError(false); setOpen(true); };
  const planeSrc = dir === "rtl" ? "/images/aviao-rtl.webp" : "/images/aviao-ltr.webp";
  const animName = dir === "rtl" ? "plane-rtl" : "plane-ltr";


  return (
    <>
      {showInvitation && (loadAnimationSchedules()["14bis"]?.invitation ?? false) && planeVisible && isBannerActive(cfg) && !open && <div className="lemos-plane-invitation pointer-events-none fixed inset-x-0 top-[max(8px,env(safe-area-inset-top,0px))] z-40 flex justify-center px-3 text-center">
        <img src="/images/faixa-aviaozinho.webp" alt="Clique no Aviãozinho e Veja" className="lemos-invitation-art w-[min(92vw,680px)] h-auto object-contain" draggable={false} />
      </div>}
      <div className="lemos-plane-lane pointer-events-none fixed inset-x-0 top-[120px] sm:top-[136px] z-[35] h-[22rem] overflow-hidden">
        {flying && !open && (
          <div
            key={dir}
            className="lemos-plane-flight absolute top-5"
            style={{ animation: `${animName} 14s linear forwards`, willChange: "transform", left: 0 }}
          >
            <div className="relative lemos-plane-glide">
              <img loading="lazy" decoding="async"
                src={planeSrc}
                onClick={handleClick}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleClick(); } }}
                alt={dir === "rtl" ? "Aviãozinho voando da direita para a esquerda" : "Aviãozinho voando da esquerda para a direita"}
                className="plane-clickable pointer-events-auto cursor-pointer relative h-[150px] w-auto select-none opacity-100 transition-[filter] duration-200 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400"
                style={{ animation: "banner-wind 3.8s ease-in-out infinite", transformOrigin: "50% 50%" }}
                draggable={false}
              />


            </div>
          </div>
        )}
      </div>

      {open && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Vídeo Abençoado" className="fixed inset-0 z-[2147483647] flex items-center justify-center bg-black">
          <video key={videoUrl} src={videoUrl} onError={() => setVideoError(true)} onEnded={() => { void recordVideoAudience("Abençoado","Aviãozinho","concluido"); awardOnce("ouca:oculto:abencoado", COINS.musica, "Vídeo Abençoado concluído!"); setOpen(false); }} controls autoPlay playsInline preload="metadata" className="absolute inset-0 h-full w-full bg-black object-contain" />
          <Button variant="secondary" size="icon" onClick={() => setOpen(false)} aria-label="Fechar vídeo" className="absolute right-3 top-[max(12px,env(safe-area-inset-top))] z-20 rounded-full">✕</Button>
          <VideoSideActions videoId="ouca:abencoado" title="Abençoado" />
          {videoError && <p role="alert" className="relative z-20 bg-black p-3 text-white">Não foi possível carregar Abençoado. <a className="underline" href={videoUrl} target="_blank" rel="noopener noreferrer">Abrir vídeo diretamente</a></p>}
        </div>, document.body
      )}

      <style>{`
        @media (min-width: 768px) {
          .lemos-plane-invitation .lemos-invitation-art { width: min(42vw, 560px); height: clamp(70px, 13dvh, 120px); object-fit: contain; }
          .lemos-plane-lane { top: calc(max(8px, env(safe-area-inset-top, 0px)) + clamp(70px, 13dvh, 120px) + 14px); height: clamp(90px, 19dvh, 175px); }
          .lemos-plane-lane .lemos-plane-flight { top: 16px; }
          .lemos-plane-lane .plane-clickable { height: clamp(65px, 13dvh, 125px); }
        }
        .lemos-invitation-art { animation: lemos-invitation-shine 2.8s ease-in-out infinite; transform-origin: center; }
        @keyframes lemos-invitation-shine {
          0%,100% { transform: scale(1); filter: drop-shadow(0 0 4px #ffd66b) brightness(1); }
          50% { transform: scale(1.025); filter: drop-shadow(0 0 12px #ffd700) brightness(1.12); }
        }
        .lemos-tab-hidden .lemos-invitation-art { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .lemos-invitation-art { animation: none; filter: drop-shadow(0 0 5px #ffd66b); } }
        .plane-clickable {
          filter: drop-shadow(0 3px 6px rgba(0,0,0,.25));
        }
        .plane-clickable:hover, .plane-clickable:focus-visible {
          filter: brightness(1.08);
        }
        .plane-clickable:active {
          filter: drop-shadow(0 3px 6px rgba(0,0,0,.25));
        }
        @keyframes plane-hand-pulse { 0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: .9; } 50% { transform: translate(-50%, -50%) scale(1.24); opacity: 1; } }
        .plane-hand-pulse { animation: plane-hand-pulse 1.3s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .plane-hand-pulse { animation: none; } }
        @keyframes plane-rtl {
          0%   { transform: translateX(calc(100vw + 12rem)); }
          100% { transform: translateX(-30rem); }
        }
        @keyframes plane-ltr {
          0%   { transform: translateX(-30rem); }
          100% { transform: translateX(calc(100vw + 12rem)); }
        }
        @keyframes smoke-puff {
          0%   { opacity: 0.75; transform: scale(0.6) translateY(0); }
          100% { opacity: 0; transform: scale(1.6) translateY(-14px); }
        }
        @keyframes banner-wind {
          0%   { transform: rotate(0deg) skewY(0deg) translateY(0); }
          25%  { transform: translateY(-16px) rotate(-4deg); }
          50%  { transform: translateY(0px) rotate(2deg); }
          75%  { transform: translateY(14px) rotate(4deg); }
          100% { transform: rotate(0deg) skewY(0deg) translateY(0); }
        }
         .lemos-tab-hidden .lemos-plane-flight, .lemos-tab-hidden .plane-clickable { animation-play-state: paused !important; }
        @media (prefers-reduced-motion: reduce) { .lemos-plane-flight { animation: none !important; left: 50% !important; transform: translateX(-50%); } .plane-clickable { animation: none !important; } }
      `}</style>
    </>
  );
}
