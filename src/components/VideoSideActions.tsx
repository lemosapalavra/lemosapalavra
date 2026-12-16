import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { Heart, Share2, MessageCircle, AtSign, X, UserPlus, UserCheck } from "lucide-react";
import { toast } from "sonner";

interface Props { videoId: string; className?: string; title?: string; src?: string; onClose?: () => void; }
type Store = { liked: boolean; comments: string[]; shares?: number; tags?: number };
const KEY = "lemos_video_social_v1";
function loadAll(): Record<string, Store> {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
const empty = (): Store => ({ liked: false, comments: [] });

export default function VideoSideActions({ videoId, className = "", title, src, onClose }: Props) {
  const [state, setState] = useState<Store>(() => loadAll()[videoId] || empty());
  const [following,setFollowing]=useState(()=>{try{return localStorage.getItem("lemos:following")==="1"}catch{return false}});
  const [panel, setPanel] = useState<"comment" | "tag" | "share" | null>(null);
  const [draft, setDraft] = useState("");
  useEffect(() => { setState(loadAll()[videoId] || empty()); setPanel(null); setDraft(""); }, [videoId]);
  const save = (next: Store) => {
    setState(next);
    try { localStorage.setItem(KEY, JSON.stringify({...loadAll(), [videoId]: next})); } catch {}
  };
  const getShareUrl = () => {
    const url = new URL(videoId.startsWith("lemosplay:") ? "/lemosplay" : (src || "/"), location.origin);
    if(videoId.startsWith("lemosplay:")) url.searchParams.set("video", videoId.slice("lemosplay:".length));
    return url.href;
  };
  const shareVideo = async (tag?: string) => {
    const url = {href:getShareUrl()};
    try {
      let shared=false;
      if(navigator.share){try{await navigator.share({title:title || "Lemos a Palavra",url:url.href,text:tag?`Para ${tag}`:title});shared=true}catch(e){if(e instanceof Error && e.name==="AbortError")return;}}
      if(!shared){try{await navigator.clipboard.writeText(url.href);toast.success("Link do vídeo copiado!")}catch{setPanel("share");return;}}
      save({...state, ...(tag ? {tags:(state.tags||0)+1} : {shares:(state.shares||0)+1})});
      setPanel(null);
    } catch(e) { if (!(e instanceof Error && e.name==="AbortError")) toast.error("Não foi possível compartilhar o vídeo."); }
  };
  const seed=Array.from(videoId).reduce((n,ch)=>(Math.imul(n,31)+ch.charCodeAt(0))>>>0,7);
  const demo=[24+seed%97,120+seed%880,8+seed%43,5+seed%31];
  const count = (n:number) => n >= 1000 ? (n/1000).toFixed(1).replace(/\.0$/,"")+" mil" : String(n);
  const control = "flex flex-col items-center gap-0.5 text-white text-[10px] font-bold drop-shadow-md active:scale-90";
  const circle = "grid h-9 w-9 sm:h-11 sm:w-11 place-items-center rounded-full border border-white/50 shadow-lg";
  return createPortal(<div className={`fixed right-2 top-0 bottom-0 w-16 sm:w-20 z-[2147483000] justify-center pointer-events-auto flex flex-col items-center gap-2 sm:gap-3 pt-12 pb-8 [@media(max-height:450px)]:gap-0.5 ${className}`} onClick={e=>e.stopPropagation()}>
    {onClose && <button type="button" aria-label="Fechar vídeo" onClick={onClose} className={control+" absolute top-2 left-1/2 -translate-x-1/2 p-0 border-0 bg-transparent"}><span className={circle+" bg-black/70 text-white"}><X size={20}/></span></button>}
    <button type="button" className={control} onClick={()=>setPanel("share")} aria-label="Compartilhar vídeo"><span className={circle+" bg-emerald-600"}><Share2 size={20}/></span><span title="Contagem demonstrativa + interações neste aparelho">{count(demo[0]+(state.shares||0))}</span></button>
    <button type="button" className={control} aria-label="Gostei" aria-pressed={state.liked} onClick={()=>save({...state, liked:!state.liked})}><span className={circle+" bg-red-600"}><Heart size={20} fill={state.liked?"currentColor":"none"}/></span><span title="Contagem demonstrativa + interações neste aparelho">{count(demo[1]+(state.liked?1:0))}</span></button>
    <button type="button" className={control} aria-label="Comentar" onClick={()=>{setDraft("");setPanel("comment");}}><span className={circle+" bg-blue-600"}><MessageCircle size={20}/></span><span title="Contagem demonstrativa + interações neste aparelho">{count(demo[2]+(state.comments||[]).length)}</span></button>
    <button type="button" className={control} aria-label="Marcar alguém" onClick={()=>{setDraft("");setPanel("tag");}}><span className={circle+" bg-violet-600"}><AtSign size={20}/></span><span title="Contagem demonstrativa + interações neste aparelho">{count(demo[3]+(state.tags||0))}</span></button>
    <button type="button" className={control} aria-label={following?"Deixar de seguir":"Seguir Lemos a Palavra"} aria-pressed={following} onClick={()=>{const next=!following;setFollowing(next);try{localStorage.setItem("lemos:following",next?"1":"0")}catch{}toast.success(next?"Você está seguindo a Lemos a Palavra!":"Você deixou de seguir.");}}><span className={circle+" bg-amber-600"}>{following?<UserCheck size={20}/>:<UserPlus size={20}/>}</span><span>{following?"Seguindo":"Seguir"}</span><span>{count(856+(following?1:0))}</span></button>
    <span className="text-[9px] text-white/80">Dados fictícios</span>
    {panel==="share" && <section role="dialog" aria-label="Compartilhar vídeo" className="absolute right-full mr-2 top-1/2 -translate-y-1/2 w-[min(70vw,320px)] rounded-xl bg-white text-amber-950 p-3 shadow-xl"><div className="flex justify-between items-center"><strong>Compartilhar vídeo</strong><button type="button" onClick={()=>setPanel(null)} aria-label="Fechar"><X size={20}/></button></div><input aria-label="Link do vídeo" readOnly value={getShareUrl()} onFocus={e=>e.currentTarget.select()} className="w-full border rounded p-2 my-2 text-sm"/><button type="button" onClick={()=>void shareVideo()} className="w-full rounded bg-amber-700 text-white py-2 font-bold">Compartilhar ou copiar</button><a className="block text-center mt-2 rounded bg-emerald-700 text-white py-2 font-bold" href={"https://wa.me/?text="+encodeURIComponent((title||"Lemos a Palavra")+" "+getShareUrl())} target="_blank" rel="noopener noreferrer">WhatsApp</a></section>}
    {panel && panel!=="share" && <section role="dialog" aria-label={panel==="comment"?"Comentários":"Marcar alguém"} className="absolute right-full mr-2 top-1/2 -translate-y-1/2 w-[min(65vw,320px)] max-h-[min(60dvh,320px)] overflow-auto rounded-xl bg-white text-amber-950 p-3 shadow-xl">
      <div className="flex justify-between items-center gap-2 mb-2"><strong>{panel==="comment"?"Comentários":"Marcar alguém"}</strong><button type="button" aria-label="Fechar" onClick={()=>setPanel(null)}><X size={20}/></button></div>
      <p className="text-xs mb-2">{panel==="comment"?"Anotações privadas neste dispositivo. Não são publicadas.":"Convide alguém a assistir pelo compartilhamento do site."}</p>
      {panel==="comment" && (state.comments || []).map((c,i)=><p key={i} className="text-sm break-words border-b py-1">{c}</p>)}
      <form onSubmit={e=>{e.preventDefault();const value=draft.trim();if(!value)return;if(panel==="comment"){save({...state,comments:[...(state.comments||[]),value]});setDraft("");}else{void shareVideo(value);}}}>
        <textarea className="w-full border rounded p-2 text-sm" maxLength={300} value={draft} onChange={e=>setDraft(e.target.value)} placeholder={panel==="comment"?"Escreva seu comentário":"Nome da pessoa"} required/>
        <button type="submit" className="mt-2 w-full rounded bg-amber-700 text-white py-2 font-bold">{panel==="comment"?"Salvar comentário":"Compartilhar convite"}</button>
      </form>
    </section>}
  </div>, document.body);
}
