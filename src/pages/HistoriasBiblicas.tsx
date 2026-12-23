import { ChevronLeft, ChevronRight, Palette, Sparkles, Volume2 } from "lucide-react";
import { useEffect,useState,useRef,useCallback } from "react";
import { awardProgress,hasClaimed } from "@/hooks/useCoins";
import ColoringCanvas from "@/components/DevotionalColoring";
import { supabase } from "@/integrations/supabase/client";
import { Link, useSearchParams } from "react-router-dom";
const stories=[{"title":"A Criação do Mundo","verse":"Gênesis 1–2","text":"Oi estrelinha!\n\nVocê sabe como o mundo foi criado ?\n\nFoi Deus quem fez tudo com muito amor !\n\nEm seis dias, criou a luz, o céu, o mar, as plantinhas, o sol, a lua, as estrelinhas e os animaizinhos !\n\nPor último, criou o homem e a mulher, e os fez semelhante a ele !\n\nDeus viu que tudo era muito bom ! No sétimo dia descansou.\n\nSabe estrelinha assim como Deus cuida da natureza ele também cuida de você !\n\nEle deixou esta missãozinha para você !\n\nCuide das plantinhas, dos animais e agradeça sempre a Deus !\n\nVamos orar juntinhos ?\n\nQuerido Deus, obrigado por criar um mundo tão lindo e por cuidar de mim. Ajuda-me a cuidar do papai, da mamãe, do vovô, da vovó e de tudo com carinho !\n\nAmém !\n\nAgora vamos colorir !\n\nEscolha suas cores favoritas, deixe a criação de Deus bem linda e conquiste cinco moedinhas !","lesson":"Cuide da criação de Deus com amor."},{"title":"Adão e Eva no Jardim do Éden","verse":"Gênesis 2–3","text":"Olá estrelinha!\r\n\r\nVamos conhecer mais uma linda história da Bíblia?\r\n\r\nDeus criou Adão e Eva e colocou os dois em um lindo jardim, cheio de arvorezinhas, frutinhas e animaizinhos.\r\n\r\nDeus passeava pelo jardim e conversava com Adão todas as tardes.\r\n\r\nUm dia, Deus disse:\r\n\r\n— Vocês podem comer todas as frutinhas de qualquer árvore, menos a frutinha daquela árvore que está ali no meio do jardim!\r\n\r\nMas a serpente enganou Eva, a fez comer e oferecer ao Adão, juntos comeram o fruto proibido.\r\n\r\nFoi assim que pela desobediência, o pecado entrou no mundo!\r\n\r\nMesmo assim, Deus continuou amando os dois e prometeu enviar alguém para vencer o mal.\r\n\r\nSabe estrelinha ! Deus nos ensina porque nos ama e quer nos proteger!\r\n\r\nE aqui vai a sua missãozinha!\r\n\r\nOuça, respeite e obedeça aos seus pais, a seus avós e a seus professores com muito carinho!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, obrigado por me amar e cuidar de mim.\r\n\r\nAjuda-me a ouvir a Tua voz, fazer boas escolhas e respeitar as pessoas.\r\n\r\nAmém!\r\n\r\nAgora vamos colorir !\r\n\r\nEscolha suas cores favoritas, deixe o Jardim do Éden bem lindo e conquiste suas cinco moedinhas!","lesson":"Deus nos ensina a escolher o que é certo."},{"title":"A Arca de Noé","verse":"Gênesis 6–9","text":"Oi estrelinha !\r\n\r\nHoje vamos conhecer a história de Noé !\r\n\r\nNaquela época as pessoas estavam fazendo muitas coisas erradas, e com isso Deus ficou muito triste.\r\n\r\nComo Noé amava e obedecia a Deus, Deus pediu para que Noé construísse uma grande arca para salvar sua família e os animaizinhos.\r\n\r\nNoé obedeceu, e choveu durante 40 dias e 40 noites !\r\n\r\nQuando a água baixou, Deus colocou um lindo arco-íris no céu, como sinal de Sua promessa !\r\n\r\nSabe estrelinha, assim como Noé, devemos confiar em Deus e obedecer aos Seus ensinamentos !\r\n\r\nTenho uma missãozinha para você !\r\n\r\nSempre obedeça ao seu papai, à sua mamãe, aos seus avós e aos seus professores em tudo o que for certo !\r\n\r\nVamos agora orar juntinhos ?\r\n\r\nQuerido Deus, ajuda-me a obedecer ao Senhor, a mamãe ao papai e aos meus vovozinhos .\r\n\r\nObrigado pelo Teu amor e por Tuas promessas !\r\n\r\nAmém!\r\n\r\nAgora é a hora de colorir !\r\n\r\nEscolha suas cores favoritas, deixe a arca de Noé bem linda e conquiste cinco moedinhas !","lesson":"Confie em Deus e obedeça aos Seus ensinamentos."},{"title":"A Torre de Babel","verse":"Gênesis 11","text":"Olá estrelinha ! vamos a mais uma historinha\r\n\r\nVocê sabia que antigamente todas as pessoas falavam a mesma língua ? verdade !\r\n\r\nMas um dia, resolveram construir uma torre tão alta que chegasse ao céu ! Queriam ficar famosas e importantes como Deus.\r\n\r\nMas Deus viu que seus corações estavam cheios de orgulho !\r\n\r\nEntão, fez com que cada um falasse línguas diferentes. Ninguém mais se entendia, e a construção parou !\r\n\r\nFoi assim que as pessoas se espalharam pelo mundo e assim passaram a falar línguas diferentes !\r\n\r\nSabe estrelinha, Deus quer que sejamos humildes e usemos nossos talentos para fazer o bem !\r\n\r\nTenho uma missãozinha para você !\r\n\r\nCompartilhe o amor de Deus com seus amiguinhos, mesmo que eles sejam diferentes de você !\r\n\r\nVamos orar juntinhos ?\r\n\r\nQuerido Deus, ajuda-me a ter um coração humilde, amar as pessoas e usar meus talentos para fazer o bem !\r\n\r\nAmém !\r\n\r\nAgora vamos colorir !\r\n\r\nEscolha suas cores favoritas, deixe a Torre de Babel bem linda e conquiste cinco moedinhas!","lesson":"Use seus talentos para fazer o bem com humildade."},{"title":"O Chamado de Abraão","verse":"Gênesis 12","text":"Olá estrelinha!\r\n\r\nHoje vamos conhecer a história de Abraão!\r\n\r\nUm dia, Deus pediu que Abraão viajasse para uma nova terra.\r\n\r\nAbraão tinha 75 anos e nem sabia para onde iria, mas confiou em Deus e obedeceu!\r\n\r\nDeus prometeu abençoá-lo e guiar seus passos!\r\n\r\nSabe estrelinha? Deus também cuida de você e quer guiar o seu caminho!\r\n\r\nTenho uma missãozinha para você!\r\n\r\nConfie em Deus e obedeça aos Seus ensinamentos!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, ajuda-me a confiar no Senhor e a obedecer sempre com muito amor!\r\n\r\nAmém!\r\n\r\nAgora vamos colorir!\r\n\r\nEscolha suas cores favoritas, deixe a história de Abraão bem linda e conquiste cinco moedinhas!","lesson":"Confie em Deus e obedeça aos Seus ensinamentos."},{"title":"Isaque","verse":"Gênesis 21–26","text":"Olá estrelinha!\r\n\r\nHoje vamos conhecer a história de Abraão!\r\n\r\nUm dia, Deus pediu que Abraão viajasse para uma nova terra.\r\n\r\nAbraão tinha 75 anos e nem sabia para onde iria, mas confiou em Deus e obedeceu!\r\n\r\nDeus prometeu abençoá-lo e guiar seus passos!\r\n\r\nSabe estrelinha? Deus também cuida de você e quer guiar o seu caminho!\r\n\r\nTenho uma missãozinha para você!\r\n\r\nConfie em Deus e obedeça aos Seus ensinamentos!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, ajuda-me a confiar no Senhor e a obedecer sempre com muito amor!\r\n\r\nAmém!\r\n\r\nAgora vamos colorir!\r\n\r\nEscolha suas cores favoritas, deixe a história de Abraão bem linda e conquiste cinco moedinhas!","lesson":"Deus sempre cumpre Suas promessas."},{"title":"Jacó","verse":"Gênesis 25–36","text":"Olá estrelinha! olha eu aqui de novo!\r\n\r\nVamos conhecer mais uma linda história da Bíblia?\r\n\r\nJacó era filho de Isaque e Rebeca e tinha um irmão gêmeo chamado Esaú.\r\n\r\nUm dia, Jacó fez uma escolha errada e precisou sair de casa.\r\n\r\nDurante a viagem, teve um sonho maravilhoso!\r\n\r\nViu uma grande escada que chegava até o céu, com anjinhos subindo e descendo!\r\n\r\nDeus falou com Jacó e prometeu estar sempre com ele!\r\n\r\nSabe estrelinha! Mesmo quando erramos, Deus continua nos amando e nos ensina a fazer o que é certo!\r\n\r\nEsta é a sua missãozinha de hoje!\r\n\r\nConverse com Deus todos os dias e confie sempre nele!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, obrigado por estar sempre comigo! Ajuda-me a fazer boas escolhas e a confiar em Ti!\r\n\r\nAmém!\r\n\r\nAgora vamos colorir!\r\n\r\nEscolha suas cores favoritas, deixe o sonho de Jacó bem lindinho e conquiste as suas cinco moedinhas!","lesson":"Deus está sempre com você. Confie nEle!"},{"title":"José vendido","verse":"Gênesis 37:1–28","text":"Vamos conhecer mais uma linda história da Bíblia?\r\n\r\nJosé era um menino muito amado por seu papai, Jacó, que lhe deu uma linda roupinha colorida!\r\n\r\nMas seus irmãos ficaram com inveja e fizeram algo muito mal e errado a ele.\r\n\r\nColocaram José em um poço vazio e depois o venderam para alguns viajantes que estavam a caminho do Egito.\r\n\r\nJosé ficou longe de sua família, mas Deus nunca o abandonou!\r\n\r\nDeus tinha um plano maravilhoso para sua vida!\r\n\r\nSabe estrelinha! Mesmo em momentos difíceis, Deus está sempre cuidando de nós!\r\n\r\nDeus deixou esta missãozinha para você!\r\n\r\nSeja bondoso não tenha inveja e trate seus irmãos e amiguinhos com muito amor, cuide deles!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, ajuda-me a ser bondoso e a confiar sempre em Ti, mesmo nos momentos mais difíceis!\r\n\r\nAmém!\r\n\r\nAgora vamos colorir!\r\n\r\nUse aquelas suas cores favoritas e deixe o desenho de José bem lindinho e conquiste cinco moedinhas!","lesson":"Deus cuida de nós mesmo nos momentos difíceis."},{"title":"José governador","verse":"Gênesis 41:37–57","text":"Olá estrelinha! que bom rever você aqui!\r\n\r\nVamos a mais uma linda história Bíblica? Esta é demais de lindinha!\r\n\r\nCerto dia o Faraó rei do Egito, teve um sonho misterioso!\r\n\r\nEntão Deus ajudou a José a entender aquele sonho que importunava tanto o faraó.\r\n\r\nJosé explicou ao faraó que haveria um tempo com muita comidinha e outro com muita fome!\r\n\r\nO Faraó ficou tão admirado que fez de José o governador do Egito!\r\n\r\nEntão José guardou muitas comidinhas e quando a fome chegou ele pôde até ajudar as muitas pessoas do Egito!\r\n\r\nViu? Deus tinha um plano maravilhoso para José e também tem um plano especial para você!\r\n\r\nE ele deixou esta missãozinha para você!\r\n\r\nSeja responsável, compartilhe o que tem e ajude quem precisa!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, obrigado por cuidar de mim! Ensina-me a ser bondoso e a ajudar as pessoas que eu conheço!\r\nprincipalmente aqueles que vivem comigo!\r\n\r\nAmém!\r\n\r\nHora da baguncinha com as cores!\r\n\r\nEscolha as cores que você mais gosta as suas mais favoritas e deixe José o governador bem lindinho e conquiste também suas cinco moedinhas!","lesson":"Seja responsável e ajude quem precisa."},{"title":"Os sonhos de José","verse":"Gênesis 37:5–11","text":"Oi estrelinha!\r\n\r\nVamos ouvir mais uma historinha de Deus?\r\n\r\nJosé era um menino que teve dois sonhos incríveis!\r\n\r\nNo primeiro, os montinhos de trigo de seus irmãos se curvavam diante do seu.\r\n\r\nNo segundo, até o sol, a lua e onze estrelinhas se curvavam diante dele!\r\n\r\nUau! Que sonhos diferentes, não é?\r\n\r\nSeus irmãos ficaram com inveja, mas Deus tinha uma linda surpresa para José!\r\n\r\nE Deus também tem planos lindos para você!\r\n\r\nSua missãozinha de hoje!\r\n\r\nTenha um coraçãozinho cheio de amor, confie em Deus e fique feliz quando seus amiguinhos conquistarem algo!\r\n\r\nVamos orar juntinhos?\r\n\r\nPapai do Céu, cuida de mim e enche meu coraçãozinho de amor e bondade!\r\n\r\nAmém!\r\n\r\nOba! Chegou a hora de colorir!\r\n\r\nEscolha suas corzinhas favoritas, pinte os sonhos de José e ganhe cinco moedinhas!\r\n\r\nVamos lá, estrelinha!","lesson":"Confie em Deus e seja bondoso."}];
const rewardKeyFor=(i:number)=>"activity:story:"+(i<2?"2026-12-15":i<4?"2026-12-16":i<6?"2026-12-17":i<8?"2026-12-18":"2026-12-19")+":"+i;
const drawingVersions = ["7a2c5b20","1a3e57ce","a02b0b36","6ceaced8","18e04f04","7ebfdf22","8dd2af11","7ae6318f","d0080822","10935f0a","ee9f7751"];
const drawing=(i:number)=>i===0?"/historias-biblicas/colorir-historia-01-v4.webp?v=7a2c5b20":"/historias-biblicas/colorir-historia-"+String(i+1).padStart(2,"0")+".webp?v="+(drawingVersions[i]||"1");
const banner=(i:number)=>"/historias-biblicas/botao-historia-"+String(i+1).padStart(2,"0")+".webp";

// Normaliza a área visível da arte, sem alterar o arquivo original.
function StoryButtonArt({index,title,completed}:{index:number;title:string;completed:boolean}){
 const [src,setSrc]=useState(()=>banner(index));
 useEffect(()=>{
   let cancelled=false;
   const img=new Image();
   img.onload=()=>{
     if(cancelled)return;
     try{
       const input=document.createElement("canvas");input.width=img.naturalWidth;input.height=img.naturalHeight;
       const ctx=input.getContext("2d");if(!ctx)return;
       ctx.drawImage(img,0,0);
       const {width:w,height:h}=input;const data=ctx.getImageData(0,0,w,h).data;
       let x0=w,y0=h,x1=-1,y1=-1;
       for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(data[(y*w+x)*4+3]>32){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}
       if(x1<x0||y1<y0)return;
       const sw=x1-x0+1,sh=y1-y0+1;
       const out=document.createElement("canvas");out.width=1000;out.height=500;
       const oc=out.getContext("2d");if(!oc)return;
       // Todos os botões ocupam exatamente a mesma área visível.
       oc.drawImage(input,x0,y0,sw,sh,10,10,980,480);
       if(!cancelled)setSrc(out.toDataURL("image/webp",0.95));
     }catch{if(!cancelled)setSrc(banner(index));}
   };
   img.src=banner(index);return()=>{cancelled=true;};
 },[index]);
 return <img src={src} alt={title} className="block w-full h-full object-fill object-center" style={{filter:completed?"grayscale(1)":"none"}}/>;
}

type DailyPlan={day:string;daily:number[];seen:number[];completed:number[]};
const dayInBrazil=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const readPending=(id:string):Record<string,boolean>=>{try{return JSON.parse(localStorage.getItem("lemos:story:pending:"+id)||"{}")||{}}catch{return {}}};
const savePending=(id:string,p:Record<string,boolean>)=>{try{localStorage.setItem("lemos:story:pending:"+id,JSON.stringify(p))}catch{}};
// These RPCs are added by the account_daily_story_schedule migration.
const storyRpc=(name:"story_daily_plan"|"story_daily_mark",args:Record<string,unknown>)=>
 (supabase.rpc as unknown as (name:string,args:Record<string,unknown>)=>Promise<{data:unknown;error:unknown}>)(name,args);
async function syncMark(id:string,index:number,completed:boolean){
 const {data,error}=await storyRpc("story_daily_mark",{p_index:index,p_completed:completed});
 if(error||data!==true)return false;
 const pending=readPending(id);if(pending[index]===completed){delete pending[index];savePending(id,pending)}return true;
}

export default function HistoriasBiblicas(){
 const [params,setParams]=useSearchParams();
 const raw=params.get("historia");
 const selected=raw===null?null:Number(raw)-1;
 const [plan,setPlan]=useState<DailyPlan|null>(null);
 const [loadError,setLoadError]=useState(false);
 const owner=useRef<string|null>(null);
 const currentDay=useRef("");
 const refreshRef=useRef<()=>void>(()=>{});
 useEffect(()=>{
   let active=true,version=0;
   const refresh=async()=>{
     const request=++version;
     try{
       const {data:{session}}=await supabase.auth.getSession();
       if(!active||request!==version)return;
       const id=session?.user.id;
       if(!id){owner.current=null;setPlan(null);setLoadError(true);return}
       if(owner.current!==id){owner.current=id;setPlan(null);currentDay.current=""}
       const seen:number[]=[],completed:number[]=[];
       let importLegacy=false;
       try{
         const legacyOwner=localStorage.getItem("lemos:stories:legacy-owner");
         const profile=JSON.parse(localStorage.getItem("lemos_user")||"{}");
         importLegacy=legacyOwner===id||(!legacyOwner&&profile.id===id);
         if(importLegacy)stories.forEach((_,i)=>{if(localStorage.getItem("lemos:story:seen:"+i)==="1")seen.push(i);if(hasClaimed(rewardKeyFor(i)))completed.push(i)});
       }catch{}
       for(const [i,done] of Object.entries(readPending(id))){await syncMark(id,Number(i),done)}
       const {data,error}=await storyRpc("story_daily_plan",{p_seen:seen,p_completed:completed,p_total:stories.length});
       if(!active||request!==version)return;
       if(error||!data)throw new Error("daily plan");
       const next=data as DailyPlan;
       if(importLegacy)try{localStorage.setItem("lemos:stories:legacy-owner",id)}catch{}
       currentDay.current=next.day;
       setPlan(next);setLoadError(false);
     }catch{if(active&&request===version)setLoadError(true)}
   };
   refreshRef.current=()=>{void refresh()};
   void refresh();
   const {data:{subscription}}=supabase.auth.onAuthStateChange((event)=>{if(event==="SIGNED_IN"||event==="SIGNED_OUT"||event==="INITIAL_SESSION"){window.setTimeout(()=>{if(active)void refresh()},0)}});
   const focus=()=>{void refresh()};
   const timer=window.setInterval(()=>{if(currentDay.current!==dayInBrazil())void refresh()},30000);
   window.addEventListener("focus",focus);
   return()=>{active=false;subscription.unsubscribe();clearInterval(timer);window.removeEventListener("focus",focus)};
 },[]);
 const recordProgress=useCallback((index:number,completed:boolean)=>{
   const id=owner.current;if(!id)return;
   const pending=readPending(id);pending[index]=!!pending[index]||completed;savePending(id,pending);
   const done=pending[index];
   setPlan(p=>p?{...p,seen:[...new Set([...p.seen,index])],completed:done?[...new Set([...p.completed,index])]:p.completed}:p);
   void syncMark(id,index,done).catch(()=>{});
 },[]);
 const visible=plan?[...new Set([...plan.seen,...plan.daily])].filter(i=>i>=0&&i<stories.length).sort((a,b)=>a-b):[];
 const opened=selected!==null&&Number.isInteger(selected)&&visible.includes(selected)?selected:null;
 useEffect(()=>{if(plan&&raw!==null&&opened===null)setParams({}, {replace:true})},[plan,raw,opened,setParams]);
 const carouselRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=carouselRef.current;if(!el)return;const sync=()=>{const item=el.querySelector("[data-story-art]");if(item)el.parentElement?.style.setProperty("--story-height",item.getBoundingClientRect().height+"px")};const observer=new ResizeObserver(sync);observer.observe(el);sync();return()=>observer.disconnect()},[opened,visible.length]);
 const move=(dir:number)=>{const el=carouselRef.current;const item=el?.firstElementChild;if(el&&item)el.scrollBy({left:dir*(item.getBoundingClientRect().width+8),behavior:"smooth"});};
 const audioRef=useRef<HTMLAudioElement|null>(null);
 const open=(i:number)=>{
   if(!visible.includes(i))return;
   window.dispatchEvent(new Event("lemos:lia-context"));
   audioRef.current?.pause();
   const audio=new Audio("/historias-biblicas/historia-"+String(i+1).padStart(2,"0")+".mp3");
   audioRef.current=audio;
   void audio.play().catch(()=>{});
   setParams({historia:String(i+1)});
 };
 useEffect(()=>{if(opened===null){audioRef.current?.pause();audioRef.current=null;}},[opened]);
 useEffect(()=>()=>{audioRef.current?.pause();},[]);
 useEffect(()=>{const back=(e:Event)=>{if(opened!==null){e.preventDefault();setParams({}, {replace:true})}};window.addEventListener("lemos:back",back);return()=>window.removeEventListener("lemos:back",back)},[opened,setParams]);
 return <main className="fixed inset-x-0 top-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-30 overflow-y-auto bg-[#241238] text-white">
 {opened===null?<div className="relative isolate flex min-h-full flex-col justify-end"><img src="/Lemos-fundo-9x16.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center"/><div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-black/65 to-transparent"/><div className="relative mx-auto w-full max-w-4xl min-w-0 px-3 pt-20 pb-12">
 <div className="mb-3 flex flex-wrap items-center justify-center gap-2"><span className="rounded-full bg-violet-950/85 px-3 py-1.5 text-center text-sm font-bold text-amber-100">{plan?.daily.length===0?"Todas as histórias já foram lidas!":"Duas novas histórias por dia!"}</span><button type="button" onClick={()=>window.dispatchEvent(new Event("lemos:lia-open"))} className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-violet-950/90 px-3 py-1.5 text-sm font-bold text-amber-100"><Volume2 size={18}/>Ouvir a LIA</button></div>
 {!plan?<div className="rounded-xl bg-violet-950/90 p-4 text-center" role="status">{loadError?<><p>Não foi possível carregar suas histórias.</p><button type="button" className="mt-2 rounded-lg bg-amber-300 px-4 py-2 font-bold text-violet-950" onClick={()=>refreshRef.current()}>Tentar novamente</button></>:"Preparando suas histórias..."}</div>:<div className="flex items-start gap-1"><button type="button" aria-label="História anterior" onClick={()=>move(-1)} className="shrink-0 w-9 sm:w-12 h-[var(--story-height)] rounded-xl border-2 border-amber-300 bg-gradient-to-b from-violet-600 to-violet-950 text-amber-100 shadow-md flex items-center justify-center active:scale-95"><ChevronLeft size={28}/></button><div ref={carouselRef} className="flex w-full min-w-0 flex-nowrap gap-2 overflow-x-auto snap-x snap-mandatory overscroll-x-contain pb-3">{visible.map(i=>{const story=stories[i],done=plan.completed.includes(i),seen=plan.seen.includes(i);return <button key={i} onClick={()=>open(i)} className="shrink-0 w-[calc(50%-4px)] sm:w-[calc(33.333%-6px)] snap-start border-0 bg-transparent p-0 shadow-none rounded-none transition-transform active:scale-95" aria-label={"História "+(i+1)+": "+story.title+(done?" (concluída)":seen?" (lida)":"")}><div data-story-art className="aspect-[2/1]"><StoryButtonArt index={i} title={story.title} completed={done}/></div><span className="block h-7 text-center text-base sm:text-lg font-black leading-7 text-[#39ff14]" style={{WebkitTextStroke:"0.8px #064e3b",paintOrder:"stroke fill",textShadow:"0 0 7px #39ff14, 1px 1px 0 #064e3b"}}>{done?"✓ Já Visto":seen?"✓ Já lida":""}</span></button>})}</div><button type="button" aria-label="Próxima história" onClick={()=>move(1)} className="shrink-0 w-9 sm:w-12 h-[var(--story-height)] rounded-xl border-2 border-amber-300 bg-gradient-to-b from-violet-600 to-violet-950 text-amber-100 shadow-md flex items-center justify-center active:scale-95"><ChevronRight size={28}/></button></div>}
 <Link to="/galeria-artistas" className="mx-auto mt-3 flex w-fit max-w-full items-center gap-3 rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-fuchsia-700 via-violet-800 to-indigo-950 px-4 py-2.5 text-left font-black text-amber-100 shadow-[0_4px_18px_rgba(251,191,36,0.35)] transition-transform active:scale-95"><span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-amber-200 bg-gradient-to-br from-yellow-300 via-amber-500 to-orange-600 text-violet-950 shadow-inner"><Palette size={29} strokeWidth={2.5}/><Sparkles size={15} className="absolute -right-1 -top-1 fill-amber-100 text-amber-100 drop-shadow"/></span><span className="leading-tight">Galeria dos<br/>Pequenos Artistas</span><ChevronRight size={20} className="shrink-0"/></Link></div></div>: <StoryPage key={opened} index={opened} initialAudio={audioRef.current} previouslyCompleted={plan?.completed.includes(opened)??false} onProgress={recordProgress}/>}
 </main>
}
function StoryPage({index,initialAudio,previouslyCompleted,onProgress}:{index:number;initialAudio:HTMLAudioElement|null;previouslyCompleted:boolean;onProgress:(index:number,completed:boolean)=>void}){
 const story=stories[index];
 const [seconds,setSeconds]=useState(0),[fills,setFills]=useState(0),[audioError,setAudioError]=useState(false),[error,setError]=useState(false),[finished,setFinished]=useState(previouslyCompleted);
 const narration=useRef<HTMLAudioElement|null>(null);
 const [paused,setPaused]=useState(false);
 const [activeWord,setActiveWord]=useState(-1);
 const wordRef=useRef<HTMLSpanElement|null>(null);
 const tokens=story.text.split(/(\s+)/);
 const words=tokens.filter(t=>t.trim());
 const count=words.length;
 const weights=words.map(w=>Math.max(1,w.replace(/[^\p{L}\p{N}]/gu,"").length/4)+(/[.!?]$/.test(w)?1.2:/[,;:]$/.test(w)?0.45:0));
 const totalWeight=weights.reduce((a,b)=>a+b,0);
 useEffect(()=>{
   const timer=window.setInterval(()=>{const a=narration.current;setActiveWord(a&&!a.paused&&Number.isFinite(a.duration)&&a.duration>0?(()=>{let remaining=a.currentTime/a.duration*totalWeight;let i=0;while(i<count-1&&remaining>=weights[i])remaining-=weights[i++];return i})():-1);},40);
   return()=>clearInterval(timer);
 },[index,count,totalWeight]);
 useEffect(()=>{if(activeWord>=0){const el=wordRef.current;if(el){const rect=el.getBoundingClientRect();if(rect.top<90||rect.bottom>window.innerHeight-110)el.scrollIntoView({block:"center",behavior:"auto"});}}},[activeWord]);
 useEffect(()=>{
   const audio=initialAudio||new Audio("/historias-biblicas/historia-"+String(index+1).padStart(2,"0")+".mp3");
   narration.current=audio;
   const ended=()=>{onProgress(index,false);localStorage.setItem("lemos:story:seen:"+index,"1");window.dispatchEvent(new Event("lemos:story:seen"));setSeconds(s=>Math.max(s,30));setPaused(true)};
   const failed=()=>{setAudioError(true);setPaused(true)};
   audio.addEventListener("ended",ended);audio.addEventListener("error",failed);
   void audio.play().then(()=>setPaused(false)).catch(()=>setPaused(true));
   return()=>{audio.pause();audio.removeEventListener("ended",ended);audio.removeEventListener("error",failed);};
 },[index,initialAudio,onProgress]);
 const rewardKey=rewardKeyFor(index);
 useEffect(()=>{const t=setInterval(()=>{if(document.visibilityState==="visible")setSeconds(s=>s+1)},1000);return()=>clearInterval(t)},[]);
 useEffect(()=>{if(previouslyCompleted)setFinished(true)},[previouslyCompleted]);
 useEffect(()=>{if(seconds>=30&&fills>=5&&!finished){awardProgress(rewardKey,5,true,"Leitura e pintura concluídas!");setFinished(true);onProgress(index,true)}},[seconds,fills,rewardKey,finished,index,onProgress]);
 useEffect(()=>{const img=new Image();img.onerror=()=>setError(true);img.src=drawing(index);return()=>{img.onerror=null}},[index]);
 return <article className="mx-auto min-h-full w-full max-w-xl space-y-4 px-4 pb-28 pt-20 sm:pt-24" style={{background:"linear-gradient(180deg,#34234d,#55436e 30%,#6b597f 40%,#83728f 50%,#a99ab5 100%)"}}>
 <header className="mx-auto w-full border-0 bg-transparent p-0 shadow-none rounded-none"><img src={banner(index)} alt={story.title} className="block w-full h-auto object-contain"/><h1 className="sr-only">{story.title}</h1><p className="mt-2 text-center font-bold text-amber-100">{story.verse}</p></header>
 <div className="flex justify-end">{audioError?<span className="text-xs">Narração indisponível.</span>:<button type="button" className="bg-transparent text-white p-2 text-xl" aria-label={paused?"Reproduzir narração":"Pausar narração"} onClick={()=>{const audio=narration.current;if(!audio)return;if(audio.paused){void audio.play().then(()=>setPaused(false)).catch(()=>setPaused(true));}else{audio.pause();setPaused(true);}}}>{paused?"🔊":"⏸"}</button>}</div>
 <section className="rounded-2xl bg-white/95 p-5 text-lg leading-relaxed text-violet-950"><style>{`@keyframes storyWordJump{0%{transform:translateY(0) scale(1)}45%{transform:translateY(-5px) scale(1.16)}100%{transform:translateY(-2px) scale(1.08)}} .story-word-active{display:inline-block;color:#b45309;font-weight:700;text-shadow:0 0 8px #ffdc73;animation:storyWordJump .35s ease-out both}@media(prefers-reduced-motion:reduce){.story-word-active{animation:none}}`}</style><p className="whitespace-pre-line">{(()=>{let n=-1;return tokens.map((token,j)=>{if(!token.trim())return token;const active=++n===activeWord;return <span key={j} ref={active?wordRef:undefined} className={active?"story-word-active":undefined}>{token}</span>})})()}</p><p className="mt-4 rounded-xl bg-amber-100 p-3 font-bold text-amber-950">{story.lesson}</p></section>
 <section><h2 className="text-center text-2xl font-black text-white">Vamos colorir?</h2>{error?<p role="alert">Não foi possível carregar o desenho original.</p>:<ColoringCanvas image={drawing(index)} title={story.title} id={"historia-original-v2-"+index} storyMode onPaint={()=>setFills(n=>n+1)}/>}</section>
 <p role="status" className="rounded-xl bg-violet-950/80 p-3 text-center text-sm">{finished?"✓ Atividade premiada": "Leia e pinte o desenho para ganhar 5 moedinhas!"}</p>
 </article>
}
