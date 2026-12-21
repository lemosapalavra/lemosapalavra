import FestiveCalendarPanel from "./FestiveCalendarPanel";
import AnnualDateField from "./AnnualDateField";
import {monthDay} from "@/lib/annualEvents";
import { supabase } from "@/integrations/supabase/client";
import { loadConfig } from "@/data/lemosPlayConfig";
import { filmesVideos, seriesGroups } from "@/data/bibleVideos";
import { loadEventBanner, saveEventBanner } from "@/data/eventBannerConfig";
import { loadTrainBanner, saveTrainBanner } from "@/data/trainBannerConfig";
import { loadKartBanner, saveKartBanner } from "@/data/kartBannerConfig";
import ChristmasThemePanel from "./ChristmasThemePanel";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { animationIds, loadAnimationSchedules, saveAnimationSchedules, refreshAnimationSchedules, type AnimationSchedule, type AnimationId } from "@/lib/animationSchedule";
const labels = { "14bis": "Aviãozinho", train: "Trenzinho", kart: "Kartzinho" };
const mascots = { "14bis": "lia-aviadora", train: "lia-maquinista", kart: "lia-piloto" };
const videoOptions = [{title:"Abençoado",src:"/Aben%C3%A7oado.mp4"},{title:"Nasceu o Rei",src:"/videos/tematicos/Nasceu%20o%20Rei.mp4"},...filmesVideos,...seriesGroups.flatMap(g=>g.videos)];
const currentVideo = (id: AnimationId) => id==="14bis"?loadEventBanner().videoUrl:id==="train"?loadTrainBanner().videoUrl:loadKartBanner().videoUrl;
const initial = (id: AnimationId): AnimationSchedule => ({ enabled: false, invitation: false, start: "", end: "" });
export default function AnimationSchedulePanel() {
  const [videos,setVideos]=useState<Partial<Record<AnimationId,string>>>({});
  const [draft, setDraft] = useState(loadAnimationSchedules);
  useEffect(()=>{void refreshAnimationSchedules().then(()=>setDraft(loadAnimationSchedules()));},[]);
  const [feedback, setFeedback] = useState<Partial<Record<AnimationId, {ok: boolean; text: string}>>>({});
  const get = (id: AnimationId) => draft[id] ?? initial(id);
  const update = (id: AnimationId, patch: Partial<AnimationSchedule>) => {
    setDraft(old => ({...old, [id]: {...(old[id] ?? initial(id)), ...patch}}));
    setFeedback(old => ({...old, [id]: undefined}));
  };
  const save = async (id: AnimationId) => {
    const cfg = get(id);
    const report = (ok: boolean, text: string) => {
      setFeedback(old => ({...old, [id]: {ok, text}}));
      if (ok) toast.success(text, {description: labels[id] + " — todos os aparelhos"});
      else toast.error(text);
    };
    if (cfg.enabled && (!monthDay(cfg.start) || !monthDay(cfg.end))) {
      report(false, "Informe o dia e o mês de início e fim para ativar o evento.");
      return;
    }
    try {
      const videoUrl=videos[id] ?? cfg.videoUrl ?? currentVideo(id);
      await saveAnimationSchedules({[id]:{...cfg,videoUrl}});
      const saved = loadAnimationSchedules()[id];
      if (!saved || saved.enabled !== cfg.enabled || saved.start !== cfg.start || saved.end !== cfg.end || saved.invitation !== cfg.invitation) throw new Error("Falha na confirmação");
      report(true, "Alterações salvas com sucesso!");
    } catch {
      report(false, "Não foi possível salvar as alterações. Tente novamente.");
    }
  };
  return <section className="bg-popover rounded-2xl border border-border p-4 mb-5 shadow-sm">
    <h2 className="text-lg font-bold mb-2">Programação de Animações</h2>
    <p className="text-xs text-muted-foreground mb-3">Informe apenas dia e mês. Os eventos ativados se repetem anualmente, inclusive em períodos que atravessam a virada do ano. Fora das datas, não são exibidos.</p>
    <div className="grid gap-4 md:grid-cols-2">
      {animationIds.map(id => <div key={id} className="rounded-xl border border-amber-300 bg-white text-amber-950 p-4 space-y-3 min-w-0">
        <header className="flex items-center justify-between gap-2 border-b border-amber-200 pb-2"><h3 className="font-bold">Tema: {labels[id]}</h3><img src={`/images/mascotes-tematicas/${mascots[id]}.webp`} alt={`LIA — ${labels[id]}`} className="h-24 w-24 object-contain" /></header>
        <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={get(id).enabled} onChange={e=>update(id,{enabled:e.target.checked})}/> Ativar</label>
        <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={get(id).invitation ?? false} onChange={e=>update(id,{invitation:e.target.checked})}/> Exibir aviso <span className="ml-auto max-w-[55%]">{id === "14bis" ? <img src="/images/faixa-aviaozinho.webp" alt="Clique no aviãozinho e veja" className="max-h-12 w-full object-contain"/> : <span className="block rounded-md bg-amber-100 px-2 py-1 text-xs text-center">Veja o {labels[id].toLowerCase()}!</span>}</span></label>
        <label className="block text-sm font-bold">Vídeo vinculado ao evento<select className="mt-1 block w-full rounded-lg border bg-white p-2" value={videos[id]??get(id).videoUrl??currentVideo(id)} onChange={e=>setVideos(old=>({...old,[id]:e.target.value}))}><option value={get(id).videoUrl??currentVideo(id)}>Vídeo atual</option>{Array.from(new Map(videoOptions.map(v=>[v.src,v])).values()).filter(v=>v.src!==currentVideo(id)).map(v=><option key={v.src} value={v.src}>{v.title}</option>)}</select></label>
        <AnnualDateField label="Data inicial" value={get(id).start} onChange={start=>update(id,{start})}/>
        <AnnualDateField label="Data final" value={get(id).end} onChange={end=>update(id,{end})}/>
        <button type="button" className="w-full rounded-lg bg-amber-500 text-amber-950 font-bold p-2" onClick={()=>save(id)}>Salvar alterações</button>
        {feedback[id] && <p role={feedback[id]?.ok ? "status" : "alert"} className={feedback[id]?.ok ? "rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 p-2 text-sm font-bold" : "rounded-lg bg-red-50 border border-red-300 text-red-800 p-2 text-sm font-bold"}>{feedback[id]?.ok ? "✓ " : ""}{feedback[id]?.text}</p>}
      </div>)}
      <ChristmasThemePanel />
      <BellAdminPanel />
    </div>
    <FestiveCalendarPanel />
    <p className="text-xs text-muted-foreground mt-2">Trenzinho e kartzinho: avisos em texto até que as artes próprias sejam disponibilizadas.</p>
  </section>;
}

function BellAdminPanel(){
  const [selected,setSelected]=useState("");
  const [active,setActive]=useState<{video_id:string;title:string;poster?:string}[]>([]);
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState("");
  const cfg=loadConfig();
  const options=Array.from(new Map([...cfg.filmes,...cfg.musicas,...cfg.louvores,...cfg.series.flatMap(g=>g.videos)].filter(v=>v.enabled!==false).map(v=>[v.id,v])).values());
  const db=supabase as any;
  const refresh=async()=>{
    const {data,error}=await db.from("video_announcements").select("video_id,title,poster").order("published_at",{ascending:false});
    if(error)throw error;
    setActive(data??[]);
  };
  useEffect(()=>{void refresh().catch(()=>setError("Não foi possível consultar os avisos.")).finally(()=>setBusy(false));},[]);
  const change=async(remove?:string)=>{
    setBusy(true);setError("");
    try{
      const v=options.find(v=>v.id===selected);
      if(!remove&&!v)throw new Error("Selecione um conteúdo.");
      const result=remove?await db.from("video_announcements").delete().eq("video_id",remove).select("video_id"):await db.from("video_announcements").upsert({video_id:v!.id,title:v!.title,poster:v!.poster??null,published_at:new Date().toISOString()},{onConflict:"video_id"}).select("video_id");
      if(result.error||!result.data?.length)throw result.error??new Error("Alteração não confirmada.");
      await refresh();toast.success("Configuração do sininho salva!");
    }catch(e){setError(e instanceof Error?e.message:"Não foi possível salvar o aviso. Verifique as permissões.");}finally{setBusy(false);}
  };
  const video=options.find(v=>v.id===selected);
  return <div className="rounded-xl border border-amber-300 bg-white text-amber-950 p-4 space-y-3 min-w-0 md:col-span-2">
    <h3 className="font-bold text-lg border-b border-amber-200 pb-2">🔔 Configuração do Sininho</h3>
    <p className="text-sm">Selecione o conteúdo que será anunciado em todos os aparelhos. O aviso permanece até o usuário concluir o vídeo.</p>
    <label className="block text-sm font-bold">Conteúdo a exibir<select className="mt-1 block w-full rounded-lg border bg-white p-2" value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Selecione um conteúdo</option>{options.map(v=><option key={v.id} value={v.id}>{v.title}</option>)}</select></label>
    {video?.poster&&<img src={video.poster} alt={video.title} className="h-28 object-contain rounded"/>}
    <button disabled={busy||!selected} className="w-full rounded-lg bg-amber-500 font-bold p-2 disabled:opacity-50" onClick={()=>void change()}>Ativar aviso selecionado</button>
    <h4 className="font-bold">Avisos ativos</h4>
    {!active.length&&!busy&&<p className="text-sm">Nenhum aviso ativo.</p>}
    {active.map(v=><div key={v.video_id} className="flex items-center justify-between gap-2 rounded-lg border p-2"><span>{v.title}</span><button disabled={busy} className="rounded bg-red-100 text-red-800 p-2 text-sm" onClick={()=>void change(v.video_id)}>Desativar</button></div>)}
    {busy&&<p role="status">Aguarde...</p>}{error&&<p role="alert" className="text-red-700">{error}</p>}
  </div>;
}
