import { useEffect, useState } from "react";
import { Star, Images, X, ShieldCheck, Award } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

const db = supabase as any;
const titles=["A Criação do Mundo","Adão e Eva no Jardim do Éden","A Arca de Noé","A Torre de Babel","O Chamado de Abraão","Isaque","Jacó","José vendido","José governador","Os sonhos de José"];
const titleFor=(n:number)=>titles[n-1] ?? ("História "+n);
const button="rounded-xl border-2 border-amber-300 bg-gradient-to-b from-violet-600 to-violet-950 px-3 py-2 font-bold text-amber-50 shadow-sm disabled:opacity-50";
const light="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 font-bold text-violet-950 disabled:opacity-50";
type Painting={id:string;story_no:number;image:string;status:"pending"|"approved"|"rejected";created_at:string;approved_at:string|null;mine:boolean;average:number|null;votes:number;my_rating:number|null;artist_name:string|null};
type Mode="public"|"mine"|"admin";
async function call(name:string,args:Record<string,unknown>){
 const {data,error}=await db.rpc(name,args);
 if(error)throw error;
 return data;
}
function useArtistFirstName(){
 const [name,setName]=useState("");
 useEffect(()=>{
  let active=true;
  const load=async()=>{
   const {data:{session}}=await supabase.auth.getSession();
   const user=session?.user;if(!user){if(active)setName("");return;}
   let profileName="";
   try{const profile=JSON.parse(localStorage.getItem("lemos_user")||"null");if(profile?.id===user.id)profileName=String(profile.name||"")}catch{}
   const metadata=user.user_metadata||{};
   const candidate=String(profileName||metadata.full_name||metadata.name||metadata.given_name||"").trim().split(/\s+/)[0].normalize("NFC");
   if(active)setName(/^[\p{L}][\p{L}'-]{0,29}$/u.test(candidate)?candidate:"");
  };
  void load().catch(()=>{});return()=>{active=false};
 },[]);
 return name;
}
const artistLabel=(p:Painting)=>p.artist_name?("Artista: "+p.artist_name):("Estrelinha "+p.id.slice(0,4).toUpperCase());
export function PublishPainting({story,image,onClose}:{story:number;image:string;onClose:()=>void}){
 const [permission,setPermission]=useState(false);
 const [showName,setShowName]=useState(false);
 const firstName=useArtistFirstName();
 const [busy,setBusy]=useState(false);
 const submit=async()=>{
  if(busy||!permission)return;
  setBusy(true);
  try{
   await call("gallery_submit_named",{p_story:story,p_image:image,p_name:showName&&firstName?firstName:null});
   toast.success("Sua pintura já está na galeria!");
   onClose();
  }catch(e:any){
   toast.error(e?.code==="23505"?"Você já enviou uma pintura desta história. Retire a anterior em Minhas publicações para enviar outra.":"Não foi possível publicar. Tente novamente.");
  }finally{setBusy(false)}
 };
 return <div role="dialog" aria-modal="true" aria-label="Publicar pintura" className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4">
  <section className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-amber-300 bg-white p-4 text-violet-950 shadow-xl">
   <div className="flex items-center justify-between gap-2"><h2 className="text-xl font-black">Publicar minha pintura</h2><button type="button" aria-label="Fechar" disabled={busy} onClick={onClose} className={light}><X size={22}/></button></div>
   <img src={image} alt="Prévia do desenho que será divulgado" className="mx-auto my-3 max-h-[42dvh] w-auto rounded-lg border border-amber-200 object-contain"/>
   <p className="text-center font-bold">{titleFor(story)}</p>
   <p className="my-2 text-sm">Com a autorização de um responsável, seu desenho será publicado imediatamente para os outros usuários. Seu sobrenome, foto e e-mail não serão divulgados. Seu primeiro nome só aparece se você autorizar.</p>
   <label className="my-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm"><input type="checkbox" checked={permission} onChange={e=>setPermission(e.target.checked)} className="mt-1 size-5 shrink-0"/>Esta pintura é minha e tenho autorização do meu responsável para divulgá-la.</label>
   {firstName&&<label className="my-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm"><input type="checkbox" checked={showName} onChange={e=>setShowName(e.target.checked)} className="mt-1 size-5 shrink-0"/>Tenho autorização do meu responsável para mostrar meu primeiro nome ({firstName}) junto à pintura.</label>}
   <button type="button" className={button+" w-full"} disabled={!permission||busy} onClick={()=>void submit()}>{busy?"Enviando…":"Publicar agora"}</button>
  </section>
 </div>
}
export default function StoryArtGallery({admin=false}:{admin?:boolean}){
 const firstName=useArtistFirstName();
 const [mode,setMode]=useState<Mode>(admin?"admin":"public");
 const [rows,setRows]=useState<Painting[]>([]);
 const [page,setPage]=useState(0);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState(false);
 const [busy,setBusy]=useState<string|null>(null);
 const [preview,setPreview]=useState<Painting|null>(null);
 const [version,setVersion]=useState(0);
 const [rewards,setRewards]=useState<{stories:number;coins:number;medal:boolean}|null>(null);
 useEffect(()=>{if(admin)return;let active=true;call("gallery_rewards",{}).then(data=>{if(active)setRewards(data?.[0]??null)}).catch(()=>{if(active)setRewards(null)});return()=>{active=false};},[admin,version,mode]);
 useEffect(()=>{
  let active=true;setLoading(true);setError(false);setRows([]);
  call("gallery_list_named",{p_mode:mode,p_offset:page*12}).then(data=>{if(active)setRows(data??[])}).catch(()=>{if(active)setError(true)}).finally(()=>{if(active)setLoading(false)});
  return()=>{active=false};
 },[mode,page,version]);
 const changeMode=(next:Mode)=>{setMode(next);setPage(0);setPreview(null)};
 const mutate=async(id:string,fn:()=>Promise<any>,success:string)=>{
  if(busy)return;setBusy(id);
  try{const result=await fn();if(result===false)throw new Error("no change");toast.success(success);setVersion(v=>v+1)}
  catch{toast.error("Não foi possível concluir. Tente novamente.")}
  finally{setBusy(null)}
 };
 return <section className="rounded-2xl bg-white/95 p-3 text-violet-950 sm:p-5">
  <h2 className="flex items-center justify-center gap-2 text-center text-xl font-black text-violet-950"><Images className="shrink-0 text-amber-600"/>{admin?"Gerenciar galeria":"Galeria dos Pequenos Artistas"}</h2>
  <p className="my-2 text-center text-sm text-violet-800">{admin?"As pinturas são publicadas automaticamente. Oculte imagens inadequadas quando necessário.":"Cada pintura é especial! Envie estrelas para incentivar seus amiguinhos."}</p>
  {!admin&&<section className="my-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-3 text-center"><div className="flex items-center justify-center gap-2 font-black text-amber-950"><Award className={rewards?.medal?"text-amber-600":"text-gray-400"} size={30}/>{rewards?.medal?"Medalha Pequeno Artista conquistada!":"Medalha Pequeno Artista"}</div><p className="mt-1 text-xs text-amber-950">Ganhe 1 moedinha na primeira avaliação de cada história publicada, qualquer que seja a nota. A primeira conquista libera a medalha.</p>{rewards&&<p className="mt-2 font-bold text-amber-900">🪙 {rewards.coins} · {rewards.stories} história(s) premiada(s)</p>}<p className="mt-1 text-[11px] text-amber-900">Crédito na carteira da conta, ainda não utilizável no álbum.</p></section>}
  {!admin&&<div className="my-3 grid grid-cols-2 gap-2"><button type="button" aria-pressed={mode==="public"} className={mode==="public"?button:light} onClick={()=>changeMode("public")}>Galeria dos artistas</button><button type="button" aria-pressed={mode==="mine"} className={mode==="mine"?button:light} onClick={()=>changeMode("mine")}>Minhas publicações</button></div>}
  <div className="mb-3 flex justify-end"><button type="button" className={light+" text-xs"} disabled={loading||!!busy} onClick={()=>setVersion(v=>v+1)}>Atualizar</button></div>
  {loading?<p role="status" className="py-8 text-center">Carregando pinturas…</p>:error?<p role="alert" className="py-6 text-center">Não foi possível carregar a galeria. Toque em Atualizar.</p>:rows.length===0?<p className="py-8 text-center text-sm">{mode==="mine"?"Você ainda não enviou pinturas. Abra uma história e toque em Publicar na galeria.":mode==="admin"?"Nenhuma pintura publicada ainda.":"Ainda não há pinturas publicadas. Seja um dos primeiros artistas!"}</p>:<div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4">{rows.map(p=><article key={p.id} className="min-w-0 overflow-hidden rounded-2xl border-2 border-amber-300 bg-amber-50 p-2 shadow-sm">
   <button type="button" onClick={()=>setPreview(p)} className="block w-full rounded-lg bg-white"><img loading="lazy" src={p.image} alt={"Pintura de "+titleFor(p.story_no)} className="mx-auto aspect-[9/16] w-full rounded-lg object-contain"/></button>
   <h3 className="mt-2 text-center text-xs font-black sm:text-sm">{titleFor(p.story_no)}</h3>
   <p className="mt-1 break-words text-center text-sm font-bold text-violet-800">{artistLabel(p)}{p.mine&&<span className="block text-xs font-medium text-violet-600">Minha pintura</span>}</p>
   {mode==="public"&&p.approved_at&&Date.now()-new Date(p.approved_at).getTime()<7*86400000&&<p className="text-center text-xs font-bold text-amber-800">✨ Novidade da semana</p>}
   {p.status==="approved"&&<><p className="my-1 text-center text-xs font-bold">{p.votes?("★ "+Number(p.average).toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1})+" · "+p.votes+" avaliações"):"Seja o primeiro a avaliar!"}</p>{mode==="public"&&!p.mine&&<div className="flex justify-center" aria-label="Avaliar pintura">{[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={n+" estrela"+(n>1?"s":"")} aria-pressed={p.my_rating===n} disabled={!!busy} className="flex min-w-0 flex-1 justify-center py-2 text-amber-600" onClick={()=>void mutate(p.id,()=>call("gallery_rate",{p_id:p.id,p_stars:n}),"Estrelas enviadas!")}><Star className="h-5 w-5 sm:h-6 sm:w-6" fill={(p.my_rating??0)>=n?"#facc15":"none"}/></button>)}</div>}</>}
   {mode!=="public"&&<p className="my-2 text-center text-xs font-bold">{p.status==="pending"?"Pendente de publicação":p.status==="approved"?"✓ Publicada":"Ocultada"}</p>}
   {mode==="mine"&&(p.artist_name||firstName)&&<button type="button" disabled={!!busy} className={light+" mb-1 w-full text-xs"} onClick={()=>{if(p.artist_name){void mutate(p.id,()=>call("gallery_set_artist_name",{p_id:p.id,p_name:null}),"Nome ocultado.");}else if(firstName&&window.confirm("Com autorização do responsável, mostrar apenas seu primeiro nome ("+firstName+") aos outros usuários nesta pintura?")){void mutate(p.id,()=>call("gallery_set_artist_name",{p_id:p.id,p_name:firstName}),"Nome exibido na pintura!");}}}>{p.artist_name?"Ocultar meu nome":"Mostrar meu nome"}</button>}
   {mode==="mine"&&<button type="button" disabled={!!busy} className={light+" w-full text-xs"} onClick={()=>{if(window.confirm("Retirar esta pintura da galeria? As avaliações desta publicação também serão retiradas."))void mutate(p.id,()=>call("gallery_remove",{p_id:p.id}),"Publicação retirada.");}}>Retirar publicação</button>}
   {admin&&<div className="mt-2 flex flex-col gap-1">{p.status!=="approved"&&<button type="button" disabled={!!busy} className="rounded-lg bg-emerald-700 p-2 text-xs font-bold text-white disabled:opacity-50" onClick={()=>void mutate(p.id,()=>call("gallery_review",{p_id:p.id,p_status:"approved"}),"Pintura publicada novamente!")}>Republicar</button>}{p.status!=="rejected"&&<button type="button" disabled={!!busy} className="rounded-lg bg-rose-700 p-2 text-xs font-bold text-white disabled:opacity-50" onClick={()=>void mutate(p.id,()=>call("gallery_review",{p_id:p.id,p_status:"rejected"}),"Pintura retirada da galeria.")}>Ocultar pintura</button>}</div>}
  </article>)}</div>}
  {!loading&&!error&&(page>0||rows.length===12)&&<div className="mt-4 flex items-center justify-between gap-2"><button type="button" className={light} disabled={page===0} onClick={()=>setPage(p=>p-1)}>Anterior</button><span className="text-xs">Página {page+1}</span><button type="button" className={light} disabled={rows.length<12} onClick={()=>setPage(p=>p+1)}>Próxima</button></div>}
  {preview&&<div role="dialog" aria-modal="true" aria-label="Pintura ampliada" className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-2 bg-black/85 p-4"><button type="button" className={button} onClick={()=>setPreview(null)}>Fechar ✕</button><img src={preview.image} alt={titleFor(preview.story_no)} className="max-h-[74dvh] max-w-full rounded-xl bg-white object-contain"/><p className="rounded-full bg-violet-950 px-4 py-2 text-center text-sm font-bold text-amber-100">{artistLabel(preview)}</p></div>}
  {admin&&<p className="mt-4 text-xs text-violet-700"><ShieldCheck className="inline h-4 w-4"/> Os usuários podem avaliar as pinturas publicadas. As ocultadas ficam fora da galeria.</p>}
 </section>
}
export function StoryGalleryPage(){
 return <main className="mx-auto min-h-full max-w-4xl px-3 pb-28 pt-20"><StoryArtGallery/><Link className={button+" mt-4 block text-center"} to="/historias-biblicas">Voltar às histórias</Link></main>
}
