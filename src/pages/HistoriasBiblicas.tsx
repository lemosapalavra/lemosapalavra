import { useEffect, useState } from "react";
import { awardProgress, hasClaimed } from "@/hooks/useCoins";

function dailyDay() {
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
 const part=(type:string)=>Number(parts.find(p=>p.type===type)?.value);
 return Math.floor(Date.UTC(part("year"),part("month")-1,part("day"))/86400000);
}
export default function HistoriasBiblicas() {
 const [day,setDay]=useState(dailyDay);
 const [opened,setOpened]=useState<{index:number;day:number}|null>(null);
 const [,refresh]=useState(0);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{const sync=()=>{setDay(dailyDay());refresh(n=>n+1);};const timer=window.setInterval(sync,60000);window.addEventListener("focus",sync);window.addEventListener("storage",sync);return()=>{clearInterval(timer);window.removeEventListener("focus",sync);window.removeEventListener("storage",sync);};},[]);
 useEffect(()=>{if(!opened)return;const back=(e:Event)=>{e.preventDefault();setOpened(null);};window.addEventListener("lemos:back",back);return()=>window.removeEventListener("lemos:back",back);},[opened]);
 // Teste inicial: somente as duas histórias individuais disponíveis.
 const first=0;
 const [loaded,setLoaded]=useState(false);
 const [readError,setReadError]=useState(false);
 const key=(d:number,i:number)=>"activity:story:"+d+":"+i;
 const url=(i:number)=>"/historias-biblicas/historia-"+String(i+1).padStart(2,"0")+".webp";
 const finish=()=>{if(!opened||!loaded)return;awardProgress(key(opened.day,opened.index),5,true,"Leitura concluída!");refresh(n=>n+1);setOpened(null);};
 return <main className="fixed inset-x-0 top-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-30 overflow-y-auto bg-[#241238]">
 {!opened ? <div className="flex min-h-full items-center justify-center">
 <div className="relative w-full max-w-[calc((100dvh-68px-env(safe-area-inset-bottom,0px))*928/1648)]">
 {!failed&&<img src="/images/historias-biblicas-diarias.webp" width={928} height={1648} fetchPriority="high" decoding="async" onError={()=>setFailed(true)} alt="Histórias Bíblicas para aprender e colorir. Duas histórinhas por dia, cinco moedinhas por leitura." className="block h-auto w-full"/>}
 {[first,first+1].map((i,n)=>{const done=hasClaimed(key(day,i));return <button key={i} aria-label={`História ${n+1} do dia, ${done?"já lida":"5 moedinhas"}`} onClick={()=>{setLoaded(false);setReadError(false);setOpened({index:i,day});}} style={failed?undefined:{left:"8%",width:"84%",top:n===0?"71.7%":"77%",height:"4.9%"}} className={failed?"m-2 block rounded-xl bg-violet-700 p-4 font-bold text-white":"absolute rounded-full bg-transparent focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300 active:bg-white/20"}>{failed?`História ${n+1} do dia · ${done?"Lida":"5 moedas"}`:done?<span className="absolute right-1 top-0 rounded-full bg-emerald-700 px-2 text-xs font-bold text-white">✓</span>:null}</button>;})}
 </div></div> : <section className="mx-auto max-w-4xl space-y-3 p-3 pt-16 text-center text-white"><h2 className="text-xl font-black">{opened.index===0?"A Criação do Mundo":"Adão e Eva no Jardim do Éden"}</h2><div className="overflow-x-auto rounded-xl bg-white"><img key={opened.index} src={url(opened.index)} alt="História bíblica para ler e colorir" fetchPriority="high" onLoad={()=>setLoaded(true)} onError={()=>setReadError(true)} className="block h-auto w-full min-w-[650px]"/></div>{readError&&<p role="alert">Não foi possível carregar a história. Volte e tente novamente.</p>}<a href={url(opened.index)} target="_blank" rel="noopener noreferrer" className="block rounded-xl bg-violet-700 p-3 font-bold">Ampliar imagem / imprimir</a><button disabled={!loaded} onClick={finish} className="w-full rounded-xl bg-emerald-700 p-4 font-bold disabled:opacity-50">{hasClaimed(key(opened.day,opened.index))?"Leitura já premiada — concluir":"Concluí a leitura · 5 moedinhas"}</button><button onClick={()=>setOpened(null)} className="p-3 font-bold">Voltar às histórias</button></section>}
 </main>;
}
