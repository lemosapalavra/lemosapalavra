import {useEffect,useState} from "react";
import {supabase} from "@/integrations/supabase/client";
type Row={id:string;page:string;user_id:string|null;visited_at:string};
export default function VideoAudiencePanel(){
 const [days,setDays]=useState(30),[refresh,setRefresh]=useState(0);
 const [rows,setRows]=useState<Row[]>([]),[names,setNames]=useState<Record<string,string>>({});
 const [truncated,setTruncated]=useState(false);
 const [error,setError]=useState(""),[loading,setLoading]=useState(true);
 useEffect(()=>{let cancelled=false;setLoading(true);setError("");setRows([]);setNames({});setTruncated(false);
 async function load(){try{
 const {data:auth,error:ae}=await supabase.auth.getUser();
 if(ae||!auth.user)throw Error("Entre como administrador.");
 const {data:allowed,error:re}=await supabase.rpc("is_admin",{_uid:auth.user.id});
 if(re||!allowed)throw Error("Acesso restrito ao administrador.");
 const since=new Date();if(days===1)since.setHours(0,0,0,0);else since.setDate(since.getDate()-days);
 const {data,error:e}=await supabase.from("page_analytics").select("id,page,user_id,visited_at").like("page","Evento: Vídeo %").gte("visited_at",since.toISOString()).order("visited_at",{ascending:false}).limit(1000);
 if(e)throw e;
 const ids=[...new Set((data??[]).flatMap(r=>r.user_id?[r.user_id]:[]))];
 const map:Record<string,string>={};
 for(let i=0;i<ids.length;i+=100){const {data:p,error:pe}=await supabase.from("profiles").select("id,name").in("id",ids.slice(i,i+100));if(pe)throw pe;for(const v of p??[])map[v.id]=v.name||"Sem nome";}
 if(!cancelled){setRows(data??[]);setNames(map);setTruncated((data??[]).length===1000);}
 }catch{if(!cancelled)setError("Não foi possível consultar a audiência. Verifique a sessão e as permissões.");}finally{if(!cancelled)setLoading(false);}}
 void load();return()=>{cancelled=true;};},[days,refresh]);
 const groups=new Map<string,{opened:number;done:number;events:Row[]}>();
 for(const r of rows){const [stage,area,title]=r.page.split(" | ");if(!title)continue;const key=title;const g=groups.get(key)??{opened:0,done:0,events:[]};if(stage==="Evento: Vídeo aberto")g.opened++;else if(stage==="Evento: Vídeo concluido")g.done++;else continue;g.events.push(r);groups.set(key,g);}
 return <section className="bg-popover rounded-2xl border p-4 mb-6">
 <h2 className="font-bold text-xl mb-2">Audiência dos Vídeos</h2>
 <p className="text-xs mb-3">Aberturas do player e conclusões registradas. Somente usuários autenticados; prévias excluídas. Até 1.000 eventos recentes no período.</p>
 <div className="flex flex-wrap gap-2 mb-3">{[1,7,30].map(d=><button key={d} aria-pressed={days===d} className="border rounded-lg p-2 text-sm" onClick={()=>setDays(d)}>{d===1?"Hoje":d+" dias"}</button>)}<button className="border rounded-lg p-2 text-sm" onClick={()=>setRefresh(v=>v+1)}>Atualizar</button></div>
 {truncated && <p role="status" className="text-sm mb-2">Limite de 1.000 eventos atingido. Selecione um período menor para um ranking mais representativo.</p>}
 {loading?<p>Consultando audiência...</p>:error?<p role="alert" className="text-red-700">{error}</p>:groups.size===0?<p>Nenhum evento de vídeo registrado no período.</p>:Array.from(groups.entries()).sort((a,b)=>b[1].done-a[1].done||b[1].opened-a[1].opened).map(([title,g])=><details key={title} className="border rounded-xl p-3 mb-2"><summary className="cursor-pointer font-bold">{title} — {g.done} concluído(s), {g.opened} abertura(s)</summary><div className="max-h-64 overflow-auto mt-2">{g.events.map(r=><div key={r.id} className="border-t py-2 text-sm"><strong>{r.user_id?names[r.user_id]||"Perfil não identificado":"Visitante"}</strong><p>{r.page.startsWith("Evento: Vídeo concluido |")?"Concluído":"Player aberto"} · {r.page.split(" | ")[1]}</p><p>{new Date(r.visited_at).toLocaleString("pt-BR")}</p></div>)}</div></details>)}
 </section>;
}
