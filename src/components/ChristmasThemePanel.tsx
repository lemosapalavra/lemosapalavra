import AnnualDateField from "./AnnualDateField";
import {annualStorageDates,monthDay} from "@/lib/annualEvents";
import { filmesVideos, seriesGroups } from "@/data/bibleVideos";
import {useEffect,useState} from "react";
import {supabase} from "@/integrations/supabase/client";
import {readTheme,type Theme} from "./ChristmasTheme";
export default function ChristmasThemePanel(){
 const [video,setVideo]=useState(()=>localStorage.getItem("lemos_christmas_video")||"/videos/tematicos/Nasceu%20o%20Rei.mp4");
 const [theme,setTheme]=useState<(Theme & {lia_christmas?:boolean})>(()=>{const base={enabled:false,starts:"12-14",ends:"12-25",stars:true,lights:true,snow:true,invitation:true};try{return {...base,...JSON.parse(localStorage.getItem("lemos_christmas_theme")||"{}")};}catch{return base;}});const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>{readTheme().then(async base=>{const {data,error}=await (supabase as any).from("seasonal_theme").select("lia_christmas").eq("id",1).single();setTheme({...base,lia_christmas:error?base.enabled:data.lia_christmas});}).catch(()=>setMessage("Banco indisponível. Os campos continuam disponíveis para configuração local."));},[]);
 const save=async()=>{if(!theme||!monthDay(theme.starts)||!monthDay(theme.ends))return;setBusy(true);try{localStorage.setItem("lemos_christmas_theme",JSON.stringify(theme));localStorage.setItem("lemos_christmas_video",video);window.dispatchEvent(new Event("lemos:seasonal"));const {data,error}=await (supabase as any).from("seasonal_theme").update({...theme,...annualStorageDates(theme.starts,theme.ends),lia_christmas:theme.enabled,stars:theme.enabled,lights:theme.enabled,snow:theme.enabled}).eq("id",1).select("id").single();if(error||!data)throw error;localStorage.setItem("lemos_christmas_video",video);setMessage("Tema global salvo; vídeo salvo neste navegador.");window.dispatchEvent(new Event("lemos:seasonal"));}catch{setMessage("Não foi possível salvar globalmente. Verifique as permissões; a configuração local foi preservada se o navegador permitiu.");}finally{setBusy(false);}};
 return <section className="rounded-xl border border-amber-300 bg-white text-amber-950 p-4 space-y-3 min-w-0">
 <header className="flex items-center justify-between gap-2 border-b border-amber-200 pb-2"><h3 className="font-bold">Tema: Trenó do Natal</h3><img src="/images/mascotes-tematicas/lia-natal.webp" alt="LIA natalina" className="h-24 w-24 object-contain"/></header>
 {theme&&<div className="space-y-3">
 <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={theme.enabled} onChange={e=>setTheme({...theme,enabled:e.target.checked})}/> Ativar</label>
 <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={theme.invitation} onChange={e=>setTheme({...theme,invitation:e.target.checked})}/> Exibir aviso <img src="/images/Aviso-Tren%C3%B3.webp" alt="Clique no Trenó e Veja" className="ml-auto max-w-[55%] max-h-12 object-contain"/></label>
 <label className="block text-sm font-bold">Vídeo vinculado ao evento<select className="mt-1 block w-full rounded-lg border bg-white p-2" value={video} onChange={e=>setVideo(e.target.value)}>{Array.from(new Map([{title:"Nasceu o Rei",src:"/videos/tematicos/Nasceu%20o%20Rei.mp4"},{title:"Abençoado",src:"/Aben%C3%A7oado.mp4"},...filmesVideos,...seriesGroups.flatMap(g=>g.videos)].map(v=>[v.src,v])).values()).map(v=><option key={v.src} value={v.src}>{v.title}</option>)}</select></label>
 {(["starts","ends"] as const).map((key,i)=><AnnualDateField key={key} label={i?"Data final":"Data inicial"} value={theme[key]} onChange={value=>setTheme({...theme,[key]:value})}/>)}
 <button className="w-full rounded-lg bg-amber-500 text-amber-950 font-bold p-2" disabled={busy||!monthDay(theme.starts)||!monthDay(theme.ends)} onClick={save}>{busy?"Salvando...":"Salvar alterações"}</button></div>}
 <p role="status" className="text-sm">{message}</p></section>;
}