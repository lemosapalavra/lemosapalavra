import LiaNarrationText from "@/components/LiaNarrationText";
import ColorindoPalavra from "@/components/ColorindoPalavra";
import CoinWalletPreview from "@/components/CoinWalletPreview";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { Download, Gift, LockKeyhole, Trophy, X, Volume2, VolumeX } from "lucide-react";
import { MATERIAIS, STATUS, statusForPoints, rewardState } from "@/data/tesourosDaPalavra";
import { useRewardExperience } from "@/hooks/useRewardExperience";

export default function TesourosDaPalavra() {
  const [coloring,setColoring]=useState(false);
  const [downloadHelp, setDownloadHelp] = useState(false);
  const [xpHelp, setXpHelp] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopAudio = () => { audioRef.current?.pause(); audioRef.current = null; setSpeaking(false); };
  useEffect(() => () => { audioRef.current?.pause(); }, []);
  const toggleAudio = () => {
    if (speaking) { stopAudio(); return; }
    const audio = new Audio("/audio/lia/lia-downloads.mp3");
    audioRef.current = audio;
    audio.onended = () => { if (audioRef.current === audio) { audioRef.current = null; setSpeaking(false); } };
    audio.onerror = () => { if (audioRef.current === audio) { audioRef.current = null; setSpeaking(false); } };
    setSpeaking(true);
    void audio.play().catch(() => { if (audioRef.current === audio) { audioRef.current = null; setSpeaking(false); } });
  };
  const { points: storedPoints, loading } = useRewardExperience();
  const points = storedPoints ?? 0;
  const current = statusForPoints(points);
  const next = STATUS.find(s => s.min > points);
  const [panel, setPanel] = useState<"levels" | "rewards" | null>(null);
  const { search } = useLocation();
  useEffect(() => {
    if (new URLSearchParams(search).get("painel") === "downloads") {
      setPanel("rewards");
      requestAnimationFrame(() => document.getElementById("biblioteca-premiacoes")?.scrollIntoView({behavior:"smooth",block:"start"}));
    }
  }, [search]);
  const progress = storedPoints === null ? 0 : next ? Math.max(0, Math.min(100, points / next.min * 100)) : 100;
  return (
    <main className="relative min-h-[calc(100dvh-65px-env(safe-area-inset-bottom,0px))] overflow-hidden bg-[var(--lemos-scenery-base)] px-0 pb-0 pt-0 text-amber-950">
      <div className="relative mx-auto w-full max-w-[720px]">
        <div className="relative z-20 flex justify-center px-3 py-3"><button type="button" onClick={()=>setXpHelp(true)} className="rounded-full border border-amber-300 bg-blue-900 px-5 py-3 text-sm font-bold text-white shadow">Como ganhar XP?</button></div>
        <div className="relative isolate mx-auto aspect-[475/868] min-h-[600px] w-full overflow-hidden [container-type:inline-size]">
          <img src="/images/tesouros-da-palavra-v3.webp" onError={e=>{if(!e.currentTarget.src.includes("tesouros-da-palavra-novo"))e.currentTarget.src="/images/tesouros-da-palavra-novo.webp?v=2";}} alt="Tesouros da Palavra — cenário ilustrado" className="absolute inset-0 block h-full w-full object-fill" />
          <div className="absolute left-[3%] top-[30.5%] grid h-[13.8%] w-[94%] grid-cols-6 items-center gap-[1%] rounded-2xl bg-gradient-to-b from-[#35548b] to-[#e4bd80] px-[2%]">
            {STATUS.map(s => <button key={s.id} type="button" onClick={()=>{setPanel("levels");requestAnimationFrame(()=>document.getElementById("tesouros-detalhes")?.scrollIntoView({behavior:"smooth",block:"start"}));}} aria-label={s.name+" — "+s.title} className="flex min-w-0 flex-col items-center justify-center text-center font-black text-white"><img src={"/images/conquistas/nivel-"+s.id+".webp"} alt="" className={"w-[78%] max-h-[8.5cqw] object-contain "+(storedPoints===null||points<s.min?"grayscale opacity-60":"drop-shadow-lg")}/><span className="text-[clamp(7px,2.6cqw,16px)] leading-tight">{s.name}</span><span className="text-[clamp(7px,2.2cqw,13px)] leading-tight text-amber-100">{s.min.toLocaleString("pt-BR")} XP</span></button>)}
          </div>
          <div onClick={()=>{setPanel("levels");requestAnimationFrame(()=>document.getElementById("tesouros-detalhes")?.scrollIntoView({behavior:"smooth",block:"start"}));}} className="cursor-pointer absolute left-[3%] top-[49.1%] flex h-[7.5%] w-[94%] items-center gap-[3%] rounded-xl bg-[#fff0cc] px-[3%] text-amber-950">
            <div className="w-[27%] text-center font-black text-[clamp(9px,2.5vw,24px)]"><span className="block text-[clamp(7px,2.85cqw,14px)]">Meus pontos</span>{storedPoints===null?"—":points.toLocaleString("pt-BR")}</div>
            <div className="flex-1 text-center"><p className="font-bold text-[clamp(7px,2.85cqw,15px)]">{storedPoints===null?(loading?"Carregando...":"Pontuação indisponível"):next?"Faltam "+(next.min-points)+" pontos!":"Nível máximo conquistado!"}</p><div className="relative mt-1 h-[clamp(12px,5.3cqw,28px)] overflow-hidden rounded-full border-2 border-amber-500 bg-amber-950"><div className="h-full rounded-full bg-gradient-to-b from-lime-300 to-green-600" style={{width:progress+"%"}}/><span className="absolute inset-0 flex items-center justify-center text-[clamp(8px,3.2cqw,16px)] font-black text-white [text-shadow:0_1px_3px_#000]">{storedPoints===null?"—":points+" / "+(next?.min??current.min)}</span></div></div>
          </div>
          <div className="absolute left-[1.5%] top-[61.5%] grid h-[17%] w-[97%] grid-cols-3 grid-rows-2 gap-[2%] rounded-xl bg-[#fff0cc] p-[1%]">
            {MATERIAIS.map((m,i)=>{const required=STATUS.find(s=>s.id===m.requiredStatus)!;const state=rewardState(storedPoints,m);const available=state==="available"||m.id==="colorir"&&storedPoints!==null;return <button key={m.id} type="button" onClick={()=>{if(m.id==="colorir"&&available){setColoring(true);return;}if(available&&m.url){const a=document.createElement("a");a.href=m.url;a.download="";a.click();return;}setPanel("rewards");requestAnimationFrame(()=>document.getElementById("tesouros-detalhes")?.scrollIntoView({behavior:"smooth",block:"start"}));}} className="flex min-h-0 flex-col items-center justify-center rounded-lg border border-amber-400 bg-white/90 px-1 text-center font-bold leading-tight text-[clamp(8px,2.45cqw,16px)]"><span aria-hidden="true" className="text-[clamp(12px,4.2cqw,28px)]">{["🎨","🔤","📚","👪","🎁","💎"][i]}</span>{m.title}<span className={available?"text-green-700":"text-amber-800"}>{available?"Disponível":state==="preparing"?"Em preparação":state==="unknown"?"Consultar pontos":"🔒 Consultar"}</span></button>})}
          </div>
        </div>
        {coloring && <ColorindoPalavra onClose={()=>setColoring(false)}/>}
        {xpHelp && createPortal(<div role="dialog" aria-modal="true" aria-label="Como ganhar XP" className="fixed inset-0 z-[2147483647] flex items-center justify-center bg-black/60 p-4"><section className="w-full max-w-md max-h-[80dvh] overflow-y-auto rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 shadow-xl"><div className="flex items-center justify-between gap-2"><h2 className="text-xl font-black">Como ganhar XP?</h2><button type="button" onClick={()=>setXpHelp(false)} aria-label="Fechar"><X/></button></div><p className="my-3 text-sm">Entre na sua conta, abra Aprenda e conclua as atividades corretamente. Os pontos confirmados são acumulados para conquistar novas medalhas.</p><div className="space-y-2 text-sm">{[["Quiz Bíblico principal",50],["Quiz de histórias bíblicas",20],["Quem Sou Eu?",20],["Verdadeiro ou Falso",20],["Complete o Versículo",20],["Construtor de Palavras",20]].map(([name,xp])=><div key={name} className="flex justify-between gap-2 rounded-lg bg-white p-2"><span>{name}</span><strong>{xp} XP</strong></div>)}</div><p className="mt-3 text-xs">Moedinhas e XP são diferentes. Repetir uma atividade já premiada não garante novos XP.</p><button type="button" onClick={()=>setXpHelp(false)} className="mt-4 w-full rounded-xl bg-blue-900 p-2 font-bold text-white">Entendi!</button></section></div>, document.body)}
        {panel === "levels" && <CoinWalletPreview />}
        {panel && <div id="tesouros-detalhes" className="scroll-mt-24 mt-4 flex items-center justify-between rounded-xl bg-white p-3 font-bold"><span>{panel==="levels"?"Minhas conquistas":"Minhas premiações"}</span><button type="button" onClick={()=>setPanel(null)} aria-label="Fechar"><X/></button></div>}
        <div className={panel==="levels"?"block px-3":"hidden"}>
        <div className="mb-3 mt-8 rounded-2xl border-2 border-amber-500 bg-gradient-to-r from-[#7e3f16] to-[#a85e20] px-4 py-3 text-center text-[#ffe4a1] shadow-lg"><Trophy className="mr-2 inline h-6 w-6"/><h2 className="inline text-xl font-black">Níveis de Conquista</h2></div>
        <p className="mb-4 text-sm text-amber-900">Cada medalha conta um novo capítulo da sua aventura!</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {STATUS.map(s => { const achieved = storedPoints !== null && points >= s.min; const isCurrent = achieved && current.id === s.id; return <div key={s.id} className={`relative rounded-[24px] border-2 p-3 text-center shadow-md transition-transform duration-200 hover:-translate-y-1 ${isCurrent ? "border-amber-500 bg-gradient-to-b from-[#fff5cd] to-white ring-2 ring-amber-300" : "border-amber-200 bg-white/95"}`} style={{ borderTopColor: s.color, borderTopWidth: 5 }}>
            {isCurrent && <span className="absolute right-2 top-2 rounded-full bg-amber-500 px-2 py-1 text-[10px] font-black text-white">Meu nível</span>}
            <div className={`mx-auto mb-2 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-b from-amber-50 to-amber-100 p-1 text-2xl ${achieved ? "shadow-[0_0_18px_rgba(251,191,36,.5)]" : ""}`} ><img src={"/images/conquistas/nivel-" + s.id + ".webp"} alt={s.name} className={"h-full w-full object-contain " + (storedPoints === null || points < s.min ? "grayscale opacity-50" : "")} /></div>
            <p className="font-black">{s.name}</p><p className="text-xs">{s.title}</p><p className="mt-1 text-xs font-semibold">{s.min} pontos</p><p className={`mt-2 text-[11px] font-bold ${achieved ? "text-emerald-700" : "text-amber-700"}`}>{achieved ? "★ Conquistado!" : "☆ A conquistar"}</p>
          </div>})}
        </div>
        </div>
        <div className={panel==="rewards"?"block px-3":"hidden"}>
        <div className="relative mt-7 mb-4">
          <button type="button" onClick={() => document.getElementById("biblioteca-premiacoes")?.scrollIntoView({ behavior: "smooth", block: "start" })} onFocus={() => setDownloadHelp(true)} aria-describedby="downloads-explicacao" aria-label="Como funcionam os downloads" className="inline-flex items-center gap-2 rounded-full border-2 border-amber-400 bg-white px-4 py-2 font-extrabold text-amber-900 shadow"><Download size={21}/> Downloads</button>
          {downloadHelp && <div id="downloads-explicacao" role="tooltip" aria-label="Explicação dos downloads" className="relative mt-4 max-w-sm rounded-[20px] border-[3px] border-amber-400 bg-white p-4 text-slate-900 shadow-[0_0_14px_rgba(255,200,35,.8)]">
            <span aria-hidden="true" className="absolute -top-[13px] left-8 h-[22px] w-[22px] rotate-45 border-l-[3px] border-t-[3px] border-amber-400 bg-white"/>
            <div className="relative flex items-start gap-2"><div className="min-w-0 flex-1 text-[13px] font-medium leading-relaxed"><LiaNarrationText text={"Bem-vindo ao Tesouro da Palavra!\n\nAqui, cada brincadeira vira uma linda conquista!\n\nBrinque, aprenda, ganhe pontos e desbloqueie presentes bíblicos para baixar!\n\nCada tesouro é uma semente de amor que Deus planta em seu coração!"} speaking={speaking} audio={audioRef.current} paragraphClasses={["","mt-2","mt-2","mt-2 font-extrabold text-amber-900"]}/></div><div className="flex shrink-0 flex-col gap-2"><button type="button" onClick={toggleAudio} aria-label={speaking ? "Parar gravação da LIA" : "Ouvir gravação da LIA"} className="rounded-full border-2 border-amber-400 bg-green-700 p-2 text-white shadow">{speaking ? <VolumeX size={18}/> : <Volume2 size={18}/>}</button><button type="button" onClick={() => { stopAudio(); setDownloadHelp(false); }} aria-label="Fechar explicação" className="rounded-full border border-amber-300 bg-white p-2 text-slate-700 shadow"><X size={18}/></button></div></div>
          </div>}
        </div>
        <h2 id="biblioteca-premiacoes" className="mb-3 mt-7 flex scroll-mt-24 items-center justify-center gap-2 rounded-2xl border-2 border-amber-500 bg-gradient-to-r from-[#7e3f16] to-[#a85e20] px-4 py-3 text-xl font-black text-[#ffe4a1] shadow-lg"><Gift className="h-6 w-6 text-amber-600"/> Biblioteca de premiações</h2>
        <p className="mb-4 text-sm">Os materiais serão adicionados gradualmente. As conquistas serão permanentes e cumulativas.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {MATERIAIS.map(m => {
            const required = STATUS.find(s => s.id === m.requiredStatus)!;
            const unlocked = storedPoints !== null && points >= required.min;
            const state = rewardState(storedPoints, m);
            const available = state === "available" || (m.id === "colorir" && unlocked);
            return <article key={m.id} className="rounded-2xl border-2 border-amber-300 bg-white/95 p-4 shadow-md transition-shadow hover:shadow-lg">
              <div className="flex items-start gap-3"><div className="rounded-xl bg-amber-100 p-3">{available ? <Download/> : <LockKeyhole/>}</div><div className="min-w-0 flex-1"><h3 className="font-bold">{m.title}</h3><p className="text-sm text-amber-800">{m.description}</p><p className="mt-1 text-xs font-bold">Status: {required.name}</p></div></div>
              {available && m.id==="colorir" ? <button onClick={()=>setColoring(true)} className="mt-3 w-full rounded-xl bg-blue-900 p-2 font-bold text-white">Colorindo a Palavra</button> : available ? <a href={m.url} download className="mt-3 block rounded-xl bg-emerald-700 p-2 text-center font-bold text-white">Baixar arquivo</a> : <p className="mt-3 rounded-xl bg-amber-50 p-2 text-center text-xs font-bold text-amber-900">{state === "unknown" ? "Pontuação indisponível — tente novamente" : unlocked ? "Material em preparação" : `Desbloqueia em ${required.name}`}</p>}
            </article>;
          })}
        </div>
        </div>
      </div>
    </main>
  );
}
