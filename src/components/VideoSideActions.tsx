import { useEffect, useState } from "react";
import { Heart, Share2, MessageCircle, AtSign, X } from "lucide-react";
import { shareSite } from "@/components/ShareButton";

interface Props { videoId: string; className?: string; title?: string; }
type Store = { liked: boolean; comments: string[] };
const KEY = "lemos_video_social_v1";
function loadAll(): Record<string, Store> {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
const empty = (): Store => ({ liked: false, comments: [] });

export default function VideoSideActions({ videoId, className = "", title }: Props) {
  const [state, setState] = useState<Store>(() => loadAll()[videoId] || empty());
  const [panel, setPanel] = useState<"comment" | "tag" | null>(null);
  const [draft, setDraft] = useState("");
  useEffect(() => { setState(loadAll()[videoId] || empty()); setPanel(null); setDraft(""); }, [videoId]);
  const save = (next: Store) => {
    setState(next);
    try { localStorage.setItem(KEY, JSON.stringify({...loadAll(), [videoId]: next})); } catch {}
  };
  const control = "flex flex-col items-center gap-0.5 text-white text-[10px] font-bold drop-shadow-md active:scale-90";
  const circle = "grid h-9 w-9 sm:h-11 sm:w-11 place-items-center rounded-full border border-white/50 shadow-lg";
  return <div className={`absolute right-2 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2 sm:gap-3 ${className}`} onClick={e=>e.stopPropagation()}>
    <button type="button" className={control} onClick={()=>void shareSite(title || videoId)} aria-label="Compartilhar vídeo"><span className={circle+" bg-emerald-600"}><Share2 size={20}/></span>Compartilhar</button>
    <button type="button" className={control} aria-pressed={state.liked} onClick={()=>save({...state, liked:!state.liked})}><span className={circle+" bg-red-600"}><Heart size={20} fill={state.liked?"currentColor":"none"}/></span>Gostei</button>
    <button type="button" className={control} onClick={()=>{setDraft("");setPanel("comment");}}><span className={circle+" bg-blue-600"}><MessageCircle size={20}/></span>Comentar</button>
    <button type="button" className={control} onClick={()=>{setDraft("");setPanel("tag");}}><span className={circle+" bg-violet-600"}><AtSign size={20}/></span>Marcar</button>
    {panel && <section role="dialog" aria-label={panel==="comment"?"Comentários":"Marcar alguém"} className="absolute right-full mr-2 top-1/2 -translate-y-1/2 w-[min(65vw,320px)] max-h-[60dvh] overflow-auto rounded-xl bg-white text-amber-950 p-3 shadow-xl">
      <div className="flex justify-between items-center gap-2 mb-2"><strong>{panel==="comment"?"Comentários":"Marcar alguém"}</strong><button type="button" aria-label="Fechar" onClick={()=>setPanel(null)}><X size={20}/></button></div>
      <p className="text-xs mb-2">{panel==="comment"?"Anotações privadas neste dispositivo. Não são publicadas.":"Convide alguém a assistir pelo compartilhamento do site."}</p>
      {panel==="comment" && (state.comments || []).map((c,i)=><p key={i} className="text-sm break-words border-b py-1">{c}</p>)}
      <form onSubmit={e=>{e.preventDefault();const value=draft.trim();if(!value)return;if(panel==="comment"){save({...state,comments:[...(state.comments||[]),value]});setDraft("");}else{void shareSite(`Para ${value}: ${title || videoId}`);setPanel(null);}}}>
        <textarea className="w-full border rounded p-2 text-sm" maxLength={300} value={draft} onChange={e=>setDraft(e.target.value)} placeholder={panel==="comment"?"Escreva seu comentário":"Nome da pessoa"} required/>
        <button type="submit" className="mt-2 w-full rounded bg-amber-700 text-white py-2 font-bold">{panel==="comment"?"Salvar comentário":"Compartilhar convite"}</button>
      </form>
    </section>}
  </div>;
}
