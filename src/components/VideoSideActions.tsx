import { useEffect, useState } from "react";
import { Share2, X } from "lucide-react";
import { toast } from "sonner";
import VideoCloseButton from "@/components/VideoCloseButton";

interface Props { videoId: string; className?: string; title?: string; src?: string; onClose?: () => void; }

/** Controles de todos os players: somente compartilhar e fechar, no topo. */
export default function VideoSideActions({ videoId, className = "", title, src, onClose }: Props) {
  const [shareOpen, setShareOpen] = useState(false);
  useEffect(() => { setShareOpen(false); }, [videoId]);

  const getShareUrl = () => {
    const isCatalog = videoId.startsWith("lemosplay:");
    const url = new URL(isCatalog ? "/lemosplay" : (src || "/"), location.origin);
    if (isCatalog) url.searchParams.set("video", videoId.slice("lemosplay:".length));
    return url.href;
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      toast.success("Link do vídeo copiado!");
      setShareOpen(false);
    } catch {
      toast.info("Selecione o link e copie manualmente.");
      setShareOpen(true);
    }
  };

  const shareVideo = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: title || "Lemos a Palavra", url: getShareUrl() });
        setShareOpen(false);
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    await copyLink();
  };

  return (
    <div className={`absolute right-[max(8px,env(safe-area-inset-right))] top-[max(8px,env(safe-area-inset-top))] z-40 flex items-center gap-2 sm:gap-3 pointer-events-auto ${className}`} onClick={e => e.stopPropagation()}>
      <button
        type="button"
        className="grid h-9 w-9 sm:h-11 sm:w-11 place-items-center rounded-full border border-white/50 shadow-lg bg-emerald-600 text-white active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        onClick={() => setShareOpen(open => !open)}
        aria-label="Compartilhar vídeo"
        title="Compartilhar vídeo"
        aria-expanded={shareOpen}
      >
        <Share2 size={20} aria-hidden="true" />
      </button>
      {onClose && <VideoCloseButton onClick={onClose} />}
      {shareOpen && (
        <section role="dialog" aria-label="Opções de compartilhamento" className="absolute right-0 top-full mt-2 w-[min(85vw,320px)] rounded-xl bg-white text-amber-950 p-3 shadow-xl">
          <div className="flex justify-between items-center gap-2">
            <strong>Compartilhar vídeo</strong>
            <button type="button" onClick={() => setShareOpen(false)} aria-label="Fechar compartilhamento"><X size={20} /></button>
          </div>
          <input aria-label="Link do vídeo" readOnly value={getShareUrl()} onFocus={e => e.currentTarget.select()} className="w-full border rounded p-2 my-2 text-sm" />
          <button type="button" onClick={() => void shareVideo()} className="w-full rounded bg-amber-700 text-white py-2 font-bold">Compartilhar ou copiar</button>
          <a className="block text-center mt-2 rounded bg-emerald-700 text-white py-2 font-bold" href={"https://wa.me/?text=" + encodeURIComponent((title || "Lemos a Palavra") + " " + getShareUrl())} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </section>
      )}
    </div>
  );
}
