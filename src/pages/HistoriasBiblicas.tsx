import { useEffect, useState, useRef } from "react";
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
 useEffect(()=>{if(!opened)return;const back=(e:Event)=>{e.preventDefault();setPaint(false);setOpened(null);};window.addEventListener("lemos:back",back);return()=>window.removeEventListener("lemos:back",back);},[opened]);
 // Teste inicial: somente as duas histórias individuais disponíveis.
 const first=0;
 const [loaded,setLoaded]=useState(false);
 const [readError,setReadError]=useState(false);
 const [paint,setPaint]=useState(false);
 const [color,setColor]=useState("#e53935");
 const [brush,setBrush]=useState(12);
 const canvas=useRef<HTMLCanvasElement>(null);
 const drawing=useRef(false);
 useEffect(()=>{if(!paint||!opened)return;const img=new Image();img.onload=()=>{const el=canvas.current;if(!el)return;el.width=900;el.height=Math.round(img.height/img.width*1800);const ctx=el.getContext("2d");ctx?.drawImage(img,img.width/2,0,img.width/2,img.height,0,0,el.width,el.height);};img.src=url(opened.index);return()=>{img.onload=null;};},[paint,opened]);
 const draw=(e:React.PointerEvent<HTMLCanvasElement>,start=false)=>{const el=e.currentTarget;const ctx=el.getContext("2d");if(!ctx)return;const rect=el.getBoundingClientRect();const x=(e.clientX-rect.left)*el.width/rect.width,y=(e.clientY-rect.top)*el.height/rect.height;if(start){drawing.current=true;el.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(x,y);}if(!drawing.current)return;ctx.strokeStyle=color;ctx.lineWidth=brush;ctx.lineCap="round";ctx.lineJoin="round";ctx.globalCompositeOperation="multiply";ctx.lineTo(x,y);ctx.stroke();};
 const printStory=()=>{if(!opened)return;const w=window.open("","_blank");if(!w)return;const img=w.document.createElement("img");img.style.cssText="width:100%;height:auto;max-height:95vh;object-fit:contain";w.document.body.style.margin="0";w.document.body.appendChild(img);img.onload=()=>{w.focus();w.print();};img.src=new URL(url(opened.index),window.location.origin).href;};

 const key=(d:number,i:number)=>"activity:story:"+d+":"+i;
 const url=(i:number)=>"/historias-biblicas/historia-"+String(i+1).padStart(2,"0")+".webp";
 const finish=()=>{if(!opened||!loaded)return;awardProgress(key(opened.day,opened.index),5,true,"Leitura concluída!");refresh(n=>n+1);setPaint(false);setOpened(null);};
 return <main className="fixed inset-x-0 top-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-30 overflow-y-auto bg-[#241238]">
 {!opened ? <div className="flex min-h-full items-center justify-center">
 <div className="relative w-full max-w-[calc((100dvh-68px-env(safe-area-inset-bottom,0px))*928/1648)]">
 {!failed&&<img src="/images/historias-biblicas-diarias.webp" width={928} height={1648} fetchPriority="high" decoding="async" onError={()=>setFailed(true)} alt="Histórias Bíblicas para aprender e colorir. Duas histórinhas por dia, cinco moedinhas por leitura." className="block h-auto w-full"/>}
 {[first,first+1].map((i,n)=>{const done=hasClaimed(key(day,i));return <button key={i} aria-label={`História ${n+1} do dia, ${done?"já lida":"5 moedinhas"}`} onClick={()=>{setLoaded(false);setReadError(false);setOpened({index:i,day});}} style={failed?undefined:{left:"8%",width:"84%",top:n===0?"71.7%":"77%",height:"4.9%"}} className={failed?"m-2 block rounded-xl bg-violet-700 p-4 font-bold text-white":"absolute rounded-full bg-transparent focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300 active:bg-white/20"}>{failed?`História ${n+1} do dia · ${done?"Lida":"5 moedas"}`:done?<span className="absolute right-1 top-0 rounded-full bg-emerald-700 px-2 text-xs font-bold text-white">✓</span>:null}</button>;})}
 </div></div> : <section className="mx-auto max-w-5xl space-y-4 p-4 pt-16 text-center text-white">
 <h2 className="text-2xl font-black">{opened.index===0?"A Criação do Mundo":"Adão e Eva no Jardim do Éden"}</h2>
 <p>Leia com carinho, divirta-se colorindo e ganhe 5 moedinhas!</p>
 <div className="grid grid-cols-3 gap-2">
 <button onClick={()=>setPaint(false)} className="rounded-2xl bg-violet-700 p-3 font-black">📖 Ler</button>
 <button disabled={!loaded} onClick={()=>setPaint(true)} className="rounded-2xl bg-pink-600 p-3 font-black disabled:opacity-50">🎨 Colorir</button>
 <button disabled={!loaded} onClick={printStory} className="rounded-2xl bg-blue-700 p-3 font-black disabled:opacity-50">🖨️ Imprimir</button>
 </div>
 <div className={paint?"hidden":"space-y-2"}>
 <p className="text-sm">Deslize para ver a história inteira. Toque na imagem para ampliar.</p>
 <div className="overflow-x-auto rounded-2xl bg-white"><a href={url(opened.index)} target="_blank" rel="noopener noreferrer"><img key={opened.index} src={url(opened.index)} alt="História bíblica para ler e colorir" fetchPriority="high" onLoad={()=>setLoaded(true)} onError={()=>setReadError(true)} className="block h-auto w-full min-w-[650px]"/></a></div>
 </div>
 {paint&&<div className="space-y-3 rounded-2xl bg-amber-50 p-3 text-amber-950"><h3 className="text-xl font-black">Vamos colorir!</h3><div className="flex flex-wrap justify-center gap-2">{["#e53935","#ff9800","#ffeb3b","#43a047","#2196f3","#673ab7","#ec407a","#795548","#222222"].map(v=><button key={v} aria-label={"Cor "+v} onClick={()=>setColor(v)} style={{background:v}} className={"h-10 w-10 rounded-full border-2 "+(color===v?"border-black ring-2 ring-amber-500":"border-white")}/>)}</div><label className="flex items-center justify-center gap-2">Pincel <input type="range" min="4" max="60" value={brush} onChange={e=>setBrush(Number(e.target.value))}/></label><canvas ref={canvas} onPointerDown={e=>draw(e,true)} onPointerMove={e=>draw(e)} onPointerUp={()=>{drawing.current=false;}} onPointerCancel={()=>{drawing.current=false;}} className="mx-auto block w-full max-w-xl touch-none rounded-xl bg-white"/><div className="flex flex-wrap justify-center gap-2"><button className="rounded-xl bg-amber-200 p-3 font-bold" onClick={()=>{const img=new Image();img.onload=()=>{const el=canvas.current;if(!el)return;const ctx=el.getContext("2d");if(!ctx)return;ctx.globalCompositeOperation="source-over";ctx.drawImage(img,img.width/2,0,img.width/2,img.height,0,0,el.width,el.height);};img.src=url(opened.index);}}>Refazer</button><button className="rounded-xl bg-violet-700 p-3 font-bold text-white" onClick={()=>{const el=canvas.current;if(!el)return;const a=document.createElement("a");a.href=el.toDataURL("image/png");a.download="minha-pintura.png";a.click();}}>Salvar pintura</button></div></div>}
 {readError&&<p role="alert">Não foi possível carregar a história. Volte e tente novamente.</p>}
 <button disabled={!loaded} onClick={finish} className="w-full rounded-2xl bg-emerald-700 p-4 text-lg font-black disabled:opacity-50">{hasClaimed(key(opened.day,opened.index))?"✓ Leitura já premiada — concluir":"🪙 Concluí a leitura · 5 moedinhas"}</button>
 <button onClick={()=>{setPaint(false);setOpened(null);}} className="rounded-xl bg-white/15 p-3 font-bold">← Voltar às histórias</button></section>}
 </main>;
}
