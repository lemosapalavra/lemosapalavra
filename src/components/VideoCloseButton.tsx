import { forwardRef, type ButtonHTMLAttributes } from "react";
import { X } from "lucide-react";

/** Botão de fechar padronizado para todos os players da Lemos. */
const VideoCloseButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className = "", ...props }, ref) => (
    <button ref={ref} type="button" aria-label="Fechar vídeo" title="Fechar vídeo" {...props}
      className={`flex flex-col items-center gap-0.5 p-0 border-0 bg-transparent text-white text-[10px] font-bold drop-shadow-md active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white rounded-full ${className}`}>
      <span className="grid h-9 w-9 sm:h-11 sm:w-11 place-items-center rounded-full border border-white/50 shadow-lg bg-black/70 text-white">
        <X size={20} aria-hidden="true" />
      </span>
    </button>
  )
);
VideoCloseButton.displayName = "VideoCloseButton";
export default VideoCloseButton;
