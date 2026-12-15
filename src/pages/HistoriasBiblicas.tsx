import { useEffect,useState } from "react";
import { awardProgress,hasClaimed } from "@/hooks/useCoins";
import ColoringCanvas from "@/components/DevotionalColoring";
import { Palette,Download,Share2 } from "lucide-react";
const dailyDay=()=>Math.floor(Date.parse(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())+"T00:00:00Z")/86400000);
const url=(i:number)=>"/historias-biblicas/historia-"+String(i+1).padStart(2,"0")+".webp";
export default function HistoriasBiblicas(){
 const [day,setDay]=useState(dailyDay),[opened,setOpened]=useState<number|null>(null),[loaded,setLoaded]=useState(false),[seconds,setSeconds]=useState(0),[paint,setPaint]=useState(false),[crop,setCrop]=useState(""),[fills,setFills]=useState(0),[error,setError]=useState(false);
 const first=0;
 const key=(i:number)=>"activity:story:"+day+":"+i;
 useEffect(()=>{const t=setInterval(()=>setDay(dailyDay()),60000);return()=>clearInterval(t)},[]);
 useEffect(()=>{if(opened===null||!loaded||paint)return;const t=setInterval(()=>{if(document.visibilityState==="visible")setSeconds(s=>s+1)},1000);return()=>clearInterval(t)},[opened,loaded,paint]);
 useEffect(()=>{const back=(e:Event)=>{if(opened!==null){e.preventDefault();setOpened(null);setPaint(false)}};window.addEventListener("lemos:back",back);return()=>window.removeEventListener("lemos:back",back)},[opened]);
 useEffect(()=>{if(opened!==null&&seconds>=30&&fills>=5)awardProgress(key(opened),5,true,"Leitura e pintura concluídas!");},[opened,seconds,fills,day]);
 const open=(i:number)=>{setOpened(i);setLoaded(false);setSeconds(0);setFills(0);setPaint(false);setCrop("");setError(false)};
 const colorir=()=>{if(opened===null)return;const img=new Image();img.onload=()=>{const c=document.createElement("canvas");c.width=Math.floor(img.width/2);c.height=img.height;c.getContext("2d")?.drawImage(img,img.width/2,0,img.width/2,img.height,0,0,c.width,c.height);setCrop(c.toDataURL("image/png"));setPaint(true)};img.src=url(opened)};
 const share=async()=>{if(opened===null)return;try{const blob=await (await fetch(url(opened))).blob();const file=new File([blob],"historia.webp",{type:"image/webp"});if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else if(navigator.share)await navigator.share({url:new URL(url(opened),location.origin).href});else window.alert("Compartilhamento indisponível neste navegador.");}catch{}};
 return <main className="fixed inset-x-0 top-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-30 overflow-y-auto bg-[#241238] text-white">
 {opened===null?<div className="relative isolate flex min-h-full flex-col justify-end"><img src="/Lemos-fundo-9x16.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center"/><div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-black/65 to-transparent"/><div className="relative mx-auto w-full max-w-lg px-3 pb-4"><p className="mb-2 text-center text-sm font-bold text-white drop-shadow-md">Todos os dias tem mais histórias!</p><div className="grid grid-cols-2 gap-2">{[first,first+1].map((i,n)=><button key={i} onClick={()=>open(i)} className="rounded-xl border-2 border-amber-300 bg-violet-900/90 p-3 font-bold min-h-20 shadow-lg"><span className="block text-lg">História - {n+1}</span><span className="block text-sm leading-tight">{["A Criação do Mundo","Adão e Eva no Jardim do Éden"][i]}</span></button>)}</div></div></div>:<>
 <div className="sticky top-0 z-10 flex justify-center gap-3 bg-[#241238] p-2">{!paint&&<><button disabled={!loaded} onClick={colorir} className="rounded-xl bg-pink-700 p-3" aria-label="Colorir"><Palette/></button><a href={url(opened)} download className="rounded-xl bg-blue-700 p-3" aria-label="Baixar"><Download/></a><button onClick={share} className="rounded-xl bg-green-700 p-3" aria-label="Compartilhar"><Share2/></button></>}</div>
 <div className={paint?"hidden":"w-full overflow-auto"}><img src={url(opened)} alt="História bíblica" onLoad={()=>setLoaded(true)} onError={()=>setError(true)} className="block h-auto w-full"/></div>
 {error&&<p>Não foi possível carregar a história.</p>}
 {paint&&crop&&<ColoringCanvas image={crop} title={"História "+(opened+1)} id={"historia-"+opened} storyMode onPaint={()=>setFills(n=>n+1)}/>}
 <p className="p-3 text-center text-sm">{hasClaimed(key(opened))?"✓ Atividade premiada":seconds<30?"Leia a história com atenção antes de colorir.": "Pinte o desenho para ganhar 5 moedinhas."}</p>
 </>}
 </main>
}
