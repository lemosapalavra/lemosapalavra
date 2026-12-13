import { useState } from "react";
import { awardProgress } from "@/hooks/useCoins";
export default function HistoriasBiblicas() {
 const [opened,setOpened]=useState<number|null>(null);
 const [read,setRead]=useState<number[]>([]);
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
 const part=(type:string)=>Number(parts.find(p=>p.type===type)?.value);
 const day=Math.floor(Date.UTC(part("year"),part("month")-1,part("day"))/86400000);
 const first=((day%26+26)%26)*2;
 const url=(i:number)=>"/historias-biblicas/historias-biblicas.pdf#page="+(i+2+(i>=40?1:0));
 const finish=(i:number)=>{awardProgress("activity:story:"+day+":"+i,5,true,"Leitura concluída! Você ganhou 5 moedinhas!");setRead(prev=>[...prev,i]);setOpened(null);};
 return <main className="fixed inset-x-0 top-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-30 overflow-y-auto bg-[#241238] pt-16">
 <div className="mx-auto max-w-3xl p-3">
 <img src="/images/capa-historias-biblicas.webp" alt="Histórias Bíblicas" className="mx-auto block w-full max-h-[45dvh] object-contain"/>
 <section className="mt-3 space-y-3 rounded-3xl bg-amber-50 p-4 text-center text-amber-950">
 <h2 className="text-2xl font-black">Duas histórinhas por dia!</h2><p className="font-bold">Leia, aprenda e ganhe 5 moedinhas por história. Amanhã tem mais!</p>
 {[first,first+1].map((i,n)=><button key={i} onClick={()=>setOpened(i)} className="block w-full rounded-2xl bg-violet-700 p-4 text-lg font-black text-white">📖 História {n+1} do dia · {read.includes(i)?"✓ Lida":"🪙 5 moedas"}</button>)}
 {opened!==null&&<div className="space-y-3 rounded-2xl bg-white p-3"><iframe key={opened} src={url(opened)} title="Leitura bíblica" className="h-[65dvh] w-full rounded-xl border"/><a href={url(opened)} target="_blank" rel="noopener noreferrer" className="block font-bold text-violet-700">Abrir leitura / imprimir</a><button onClick={()=>finish(opened)} className="w-full rounded-xl bg-emerald-700 p-4 font-bold text-white">Concluí a leitura 🪙</button><button onClick={()=>setOpened(null)} className="font-bold">Voltar às histórias</button></div>}
 </section></div></main>;
}
