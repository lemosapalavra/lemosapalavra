import {useEffect,useState} from "react";
import {supabase} from "@/integrations/supabase/client";
import {readTheme,type Theme} from "./ChristmasTheme";
export default function ChristmasThemePanel(){
 const [theme,setTheme]=useState<(Theme & {lia_christmas?:boolean})|null>(null);const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>{readTheme().then(async base=>{const {data,error}=await (supabase as any).from("seasonal_theme").select("lia_christmas").eq("id",1).single();if(error)throw error;setTheme({...base,lia_christmas:data.lia_christmas});}).catch(()=>setMessage("Configuração indisponível. Instale a tabela do tema natalino."));},[]);
 const save=async()=>{if(!theme||theme.starts>theme.ends)return;setBusy(true);try{const {data,error}=await (supabase as any).from("seasonal_theme").update({...theme,lia_christmas:theme.enabled,stars:theme.enabled,lights:theme.enabled,snow:theme.enabled}).eq("id",1).select("id").single();if(error||!data)throw error;setMessage("Configuração global salva!");window.dispatchEvent(new Event("lemos:seasonal"));}catch{setMessage("Não foi possível salvar. Verifique as permissões.");}finally{setBusy(false);}};
 return <section className="rounded-xl border border-amber-300 bg-white text-amber-950 p-4 space-y-3 min-w-0">
 <header className="flex items-center justify-between gap-2 border-b border-amber-200 pb-2"><h3 className="font-bold">Tema: Trenó do Natal</h3><img src="/images/mascotes-tematicas/lia-natal.webp" alt="LIA natalina" className="h-24 w-24 object-contain"/></header>
 {theme&&<div className="space-y-3">
 <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={theme.enabled} onChange={e=>setTheme({...theme,enabled:e.target.checked})}/> Ativar</label>
 <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={theme.invitation} onChange={e=>setTheme({...theme,invitation:e.target.checked})}/> Exibir aviso <img src="/images/Aviso-Tren%C3%B3.webp" alt="Clique no Trenó e Veja" className="ml-auto max-w-[55%] max-h-12 object-contain"/></label>
 {(["starts","ends"] as const).map((key,i)=><label key={key} className="block text-xs">{i?"Data final":"Data inicial"}<input className="block w-full rounded border bg-background p-2" type="date" min={i?theme.starts:undefined} value={theme[key]} onChange={e=>setTheme({...theme,[key]:e.target.value})}/></label>)}
 <button className="w-full rounded-lg bg-amber-500 text-amber-950 font-bold p-2" disabled={busy||!theme.starts||!theme.ends||theme.starts>theme.ends} onClick={save}>{busy?"Salvando...":"Salvar alterações"}</button></div>}
 <p role="status" className="text-sm">{message}</p></section>;
}