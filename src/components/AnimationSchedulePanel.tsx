import { filmesVideos, seriesGroups } from "@/data/bibleVideos";
import { loadEventBanner, saveEventBanner } from "@/data/eventBannerConfig";
import { loadTrainBanner, saveTrainBanner } from "@/data/trainBannerConfig";
import { loadKartBanner, saveKartBanner } from "@/data/kartBannerConfig";
import ChristmasThemePanel from "./ChristmasThemePanel";
import { useState } from "react";
import { toast } from "sonner";
import { animationIds, loadAnimationSchedules, saveAnimationSchedules, type AnimationSchedule, type AnimationId } from "@/lib/animationSchedule";
const labels = { "14bis": "Aviãozinho", train: "Trenzinho", kart: "Kartzinho" };
const mascots = { "14bis": "lia-aviadora", train: "lia-maquinista", kart: "lia-piloto" };
const videoOptions = [{title:"Abençoado",src:"/Aben%C3%A7oado.mp4"},{title:"Nasceu o Rei",src:"/videos/tematicos/Nasceu%20o%20Rei.mp4"},...filmesVideos,...seriesGroups.flatMap(g=>g.videos)];
const currentVideo = (id: AnimationId) => id==="14bis"?loadEventBanner().videoUrl:id==="train"?loadTrainBanner().videoUrl:loadKartBanner().videoUrl;
const initial = (id: AnimationId): AnimationSchedule => ({ enabled: id === "14bis", start: "", end: "" });
export default function AnimationSchedulePanel() {
  const [videos,setVideos]=useState<Partial<Record<AnimationId,string>>>({});
  const [draft, setDraft] = useState(loadAnimationSchedules);
  const [feedback, setFeedback] = useState<Partial<Record<AnimationId, {ok: boolean; text: string}>>>({});
  const get = (id: AnimationId) => draft[id] ?? initial(id);
  const update = (id: AnimationId, patch: Partial<AnimationSchedule>) => {
    setDraft(old => ({...old, [id]: {...(old[id] ?? initial(id)), ...patch}}));
    setFeedback(old => ({...old, [id]: undefined}));
  };
  const save = (id: AnimationId) => {
    const cfg = get(id);
    const report = (ok: boolean, text: string) => {
      setFeedback(old => ({...old, [id]: {ok, text}}));
      if (ok) toast.success(text, {description: labels[id] + " — neste navegador"});
      else toast.error(text);
    };
    if (cfg.start && cfg.end && cfg.start > cfg.end) {
      report(false, "A data final deve ser igual ou posterior à inicial.");
      return;
    }
    try {
      const videoUrl=videos[id] ?? currentVideo(id);
      if(id==="14bis") saveEventBanner({...loadEventBanner(),videoUrl});
      else if(id==="train") saveTrainBanner({...loadTrainBanner(),videoUrl});
      else saveKartBanner({...loadKartBanner(),videoUrl});
      saveAnimationSchedules({...loadAnimationSchedules(), [id]: cfg});
      const saved = loadAnimationSchedules()[id];
      if (!saved || saved.enabled !== cfg.enabled || saved.start !== cfg.start || saved.end !== cfg.end || saved.invitation !== cfg.invitation) throw new Error("Falha na confirmação");
      report(true, "Alterações salvas com sucesso!");
    } catch {
      report(false, "Não foi possível salvar as alterações. Tente novamente.");
    }
  };
  return <section className="bg-popover rounded-2xl border border-border p-4 mb-5 shadow-sm">
    <h2 className="text-lg font-bold mb-2">Programação de Animações</h2>
    <p className="text-xs text-muted-foreground mb-3">Datas inclusivas. Sem datas, permanece ativo quando ligado. Configuração neste navegador.</p>
    <div className="grid gap-4 md:grid-cols-2">
      {animationIds.map(id => <div key={id} className="rounded-xl border border-amber-300 bg-white text-amber-950 p-4 space-y-3 min-w-0">
        <header className="flex items-center justify-between gap-2 border-b border-amber-200 pb-2"><h3 className="font-bold">Tema: {labels[id]}</h3><img src={`/images/mascotes-tematicas/${mascots[id]}.webp`} alt={`LIA — ${labels[id]}`} className="h-24 w-24 object-contain" /></header>
        <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={get(id).enabled} onChange={e=>update(id,{enabled:e.target.checked})}/> Ativar</label>
        <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={get(id).invitation ?? (id === "14bis")} onChange={e=>update(id,{invitation:e.target.checked})}/> Exibir aviso <span className="ml-auto max-w-[55%]">{id === "14bis" ? <img src="/images/faixa-aviaozinho.webp" alt="Clique no aviãozinho e veja" className="max-h-12 w-full object-contain"/> : <span className="block rounded-md bg-amber-100 px-2 py-1 text-xs text-center">Veja o {labels[id].toLowerCase()}!</span>}</span></label>
        <label className="block text-sm font-bold">Vídeo vinculado ao evento<select className="mt-1 block w-full rounded-lg border bg-white p-2" value={videos[id]??currentVideo(id)} onChange={e=>setVideos(old=>({...old,[id]:e.target.value}))}><option value={currentVideo(id)}>Vídeo atual</option>{Array.from(new Map(videoOptions.map(v=>[v.src,v])).values()).filter(v=>v.src!==currentVideo(id)).map(v=><option key={v.src} value={v.src}>{v.title}</option>)}</select></label>
        <label className="block text-xs">Data inicial<input type="date" className="block w-full rounded border bg-background p-2" value={get(id).start} onChange={e=>update(id,{start:e.target.value})}/></label>
        <label className="block text-xs">Data final<input type="date" className="block w-full rounded border bg-background p-2" min={get(id).start || undefined} value={get(id).end} onChange={e=>update(id,{end:e.target.value})}/></label>
        <button type="button" className="w-full rounded-lg bg-amber-500 text-amber-950 font-bold p-2" onClick={()=>save(id)}>Salvar alterações</button>
        {feedback[id] && <p role={feedback[id]?.ok ? "status" : "alert"} className={feedback[id]?.ok ? "rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 p-2 text-sm font-bold" : "rounded-lg bg-red-50 border border-red-300 text-red-800 p-2 text-sm font-bold"}>{feedback[id]?.ok ? "✓ " : ""}{feedback[id]?.text}</p>}
      </div>)}
      <ChristmasThemePanel />
    </div>
    <p className="text-xs text-muted-foreground mt-2">Trenzinho e kartzinho: avisos em texto até que as artes próprias sejam disponibilizadas.</p>
  </section>;
}
