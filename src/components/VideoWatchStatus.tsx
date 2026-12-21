export default function VideoWatchStatus({ pct, completed }: { pct: number; completed: boolean }) {
  if (!pct && !completed) return null;
  return <div className="absolute inset-x-0 bottom-0 z-10 bg-black/90 text-center pointer-events-none">
    {!completed && <div role="progressbar" aria-label="Progresso do vídeo" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-1.5 bg-white/30"><div className="h-full bg-red-500" style={{ width: `${pct}%` }} /></div>}
    <span className={`block py-1 text-xs sm:text-sm font-bold leading-tight ${completed ? "text-green-400" : "text-white"}`}>{completed ? "✓ Já Visto" : "Continuar vendo?"}</span>
  </div>;
}
