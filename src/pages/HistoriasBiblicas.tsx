import { useEffect,useState,useRef } from "react";
import { awardProgress,hasClaimed } from "@/hooks/useCoins";
import ColoringCanvas from "@/components/DevotionalColoring";
import { useSearchParams } from "react-router-dom";
const stories=[{"title":"A Criação do Mundo","verse":"Gênesis 1–2","text":"Oi estrelinha!\n\nVocê sabe como o mundo foi criado ?\n\nFoi Deus quem fez tudo com muito amor !\n\nEm seis dias, criou a luz, o céu, o mar, as plantinhas, o sol, a lua, as estrelinhas e os animaizinhos !\n\nPor último, criou o homem e a mulher, e os fez semelhante a ele !\n\nDeus viu que tudo era muito bom ! No sétimo dia descansou.\n\nSabe estrelinha assim como Deus cuida da natureza ele também cuida de você !\n\nEle deixou esta missãozinha para você !\n\nCuide das plantinhas, dos animais e agradeça sempre a Deus !\n\nVamos orar juntinhos ?\n\nQuerido Deus, obrigado por criar um mundo tão lindo e por cuidar de mim. Ajuda-me a cuidar do papai, da mamãe, do vovô, da vovó e de tudo com carinho !\n\nAmém !\n\nAgora vamos colorir !\n\nEscolha suas cores favoritas, deixe a criação de Deus bem linda e conquiste cinco moedinhas !","lesson":"Cuide da criação de Deus com amor."},{"title":"Adão e Eva no Jardim do Éden","verse":"Gênesis 2–3","text":"Olá estrelinha!\r\n\r\nVamos conhecer mais uma linda história da Bíblia?\r\n\r\nDeus criou Adão e Eva e colocou os dois em um lindo jardim, cheio de arvorezinhas, frutinhas e animaizinhos.\r\n\r\nDeus passeava pelo jardim e conversava com Adão todas as tardes.\r\n\r\nUm dia, Deus disse:\r\n\r\n— Vocês podem comer todas as frutinhas de qualquer árvore, menos a frutinha daquela árvore que está ali no meio do jardim!\r\n\r\nMas a serpente enganou Eva, a fez comer e oferecer ao Adão, juntos comeram o fruto proibido.\r\n\r\nFoi assim que pela desobediência, o pecado entrou no mundo!\r\n\r\nMesmo assim, Deus continuou amando os dois e prometeu enviar alguém para vencer o mal.\r\n\r\nSabe estrelinha ! Deus nos ensina porque nos ama e quer nos proteger!\r\n\r\nE aqui vai a sua missãozinha!\r\n\r\nOuça, respeite e obedeça aos seus pais, a seus avós e a seus professores com muito carinho!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, obrigado por me amar e cuidar de mim.\r\n\r\nAjuda-me a ouvir a Tua voz, fazer boas escolhas e respeitar as pessoas.\r\n\r\nAmém!\r\n\r\nAgora vamos colorir !\r\n\r\nEscolha suas cores favoritas, deixe o Jardim do Éden bem lindo e conquiste suas cinco moedinhas!","lesson":"Deus nos ensina a escolher o que é certo."},{"title":"A Arca de Noé","verse":"Gênesis 6–9","text":"Oi estrelinha !\r\n\r\nHoje vamos conhecer a história de Noé !\r\n\r\nNaquela época as pessoas estavam fazendo muitas coisas erradas, e com isso Deus ficou muito triste.\r\n\r\nComo Noé amava e obedecia a Deus, Deus pediu para que Noé construísse uma grande arca para salvar sua família e os animaizinhos.\r\n\r\nNoé obedeceu, e choveu durante 40 dias e 40 noites !\r\n\r\nQuando a água baixou, Deus colocou um lindo arco-íris no céu, como sinal de Sua promessa !\r\n\r\nSabe estrelinha, assim como Noé, devemos confiar em Deus e obedecer aos Seus ensinamentos !\r\n\r\nTenho uma missãozinha para você !\r\n\r\nSempre obedeça ao seu papai, à sua mamãe, aos seus avós e aos seus professores em tudo o que for certo !\r\n\r\nVamos agora orar juntinhos ?\r\n\r\nQuerido Deus, ajuda-me a obedecer ao Senhor, a mamãe ao papai e aos meus vovozinhos .\r\n\r\nObrigado pelo Teu amor e por Tuas promessas !\r\n\r\nAmém!\r\n\r\nAgora é a hora de colorir !\r\n\r\nEscolha suas cores favoritas, deixe a arca de Noé bem linda e conquiste cinco moedinhas !","lesson":"Confie em Deus e obedeça aos Seus ensinamentos."},{"title":"A Torre de Babel","verse":"Gênesis 11","text":"Olá estrelinha ! vamos a mais uma historinha\r\n\r\nVocê sabia que antigamente todas as pessoas falavam a mesma língua ? verdade !\r\n\r\nMas um dia, resolveram construir uma torre tão alta que chegasse ao céu ! Queriam ficar famosas e importantes como Deus.\r\n\r\nMas Deus viu que seus corações estavam cheios de orgulho !\r\n\r\nEntão, fez com que cada um falasse línguas diferentes. Ninguém mais se entendia, e a construção parou !\r\n\r\nFoi assim que as pessoas se espalharam pelo mundo e assim passaram a falar línguas diferentes !\r\n\r\nSabe estrelinha, Deus quer que sejamos humildes e usemos nossos talentos para fazer o bem !\r\n\r\nTenho uma missãozinha para você !\r\n\r\nCompartilhe o amor de Deus com seus amiguinhos, mesmo que eles sejam diferentes de você !\r\n\r\nVamos orar juntinhos ?\r\n\r\nQuerido Deus, ajuda-me a ter um coração humilde, amar as pessoas e usar meus talentos para fazer o bem !\r\n\r\nAmém !\r\n\r\nAgora vamos colorir !\r\n\r\nEscolha suas cores favoritas, deixe a Torre de Babel bem linda e conquiste cinco moedinhas!","lesson":"Use seus talentos para fazer o bem com humildade."}];
const dailyDay=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const drawing=(i:number)=>i===0?"/historias-biblicas/colorir-historia-01.png?v=cc33d4bb":i===1?"/historias-biblicas/colorir-historia-02.webp?v=f4327207":"/historias-biblicas/colorir-historia-"+String(i+1).padStart(2,"0")+".webp";
const banner=(i:number)=>"/historias-biblicas/botao-historia-"+String(i+1).padStart(2,"0")+".webp";
export default function HistoriasBiblicas(){
 const [params,setParams]=useSearchParams();
 const raw=params.get("historia");
 const selected=raw===null?null:Number(raw)-1;
 const opened=selected!==null&&Number.isInteger(selected)&&selected>=0&&selected<stories.length?selected:null;
 const [day,setDay]=useState(dailyDay);
 const elapsed=Math.max(0,Math.floor((Date.parse(day+"T00:00:00Z")-Date.parse("2026-12-15T00:00:00Z"))/86400000));
 const first=Math.min(elapsed*2,Math.max(0,stories.length-2));
 const audioRef=useRef<HTMLAudioElement|null>(null);
 const open=(i:number)=>{
   audioRef.current?.pause();
   const audio=new Audio("/historias-biblicas/historia-"+String(i+1).padStart(2,"0")+".mp3");
   audioRef.current=audio;
   void audio.play().catch(()=>{});
   setParams({historia:String(i+1)});
 };
 useEffect(()=>{if(opened===null){audioRef.current?.pause();audioRef.current=null;}},[opened]);
 useEffect(()=>()=>{audioRef.current?.pause();},[]);
 useEffect(()=>{const t=setInterval(()=>setDay(dailyDay()),60000);return()=>clearInterval(t)},[]);
 useEffect(()=>{const back=(e:Event)=>{if(opened!==null){e.preventDefault();setParams({}, {replace:true})}};window.addEventListener("lemos:back",back);return()=>window.removeEventListener("lemos:back",back)},[opened,setParams]);
 return <main className="fixed inset-x-0 top-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-30 overflow-y-auto bg-[#241238] text-white">
 {opened===null?<div className="relative isolate flex min-h-full flex-col justify-end"><img src="/Lemos-fundo-9x16.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center"/><div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-black/65 to-transparent"/><div className="relative mx-auto w-full max-w-lg px-3 pb-[136px] sm:pb-[160px]"><div className="grid grid-cols-2 gap-2">{[first,first+1].map((i,n)=><button key={i} onClick={()=>open(i)} className="min-w-0 w-full aspect-[2/1] border-0 bg-transparent p-0 shadow-none rounded-none transition-transform active:scale-95" aria-label={"História "+(n+1)+": "+stories[i].title}><img src={banner(i)} alt={stories[i].title} className="block w-full h-full object-contain object-center" style={{transform:i===0?"scale(0.90)":"none"}}/></button>)}</div><style>{`@keyframes dailyStoryGlow{0%,100%{transform:scale(.97);text-shadow:0 0 8px #ffda38,0 0 16px #ffbd00}50%{transform:scale(1.025);text-shadow:0 0 12px #fff3a0,0 0 24px #ffdf00,0 0 34px #ffbd00}} .daily-story-glow{animation:dailyStoryGlow 1.8s ease-in-out infinite} @media(prefers-reduced-motion:reduce){.daily-story-glow{animation:none;text-shadow:0 0 12px #ffdf00}}`}</style><p className="daily-story-glow absolute inset-x-0 bottom-10 sm:bottom-12 px-1 text-center text-2xl sm:text-3xl font-black leading-tight text-yellow-300" style={{WebkitTextStroke:"1.8px #000",paintOrder:"stroke fill"}}>Todo dia uma nova História</p></div></div>: <StoryPage key={opened} index={opened} day={day} initialAudio={audioRef.current}/>}
 </main>
}
function StoryPage({index,day,initialAudio}:{index:number;day:string;initialAudio:HTMLAudioElement|null}){
 const story=stories[index];
 const [seconds,setSeconds]=useState(0),[fills,setFills]=useState(0),[audioError,setAudioError]=useState(false),[error,setError]=useState(false),[finished,setFinished]=useState(false);
 const narration=useRef<HTMLAudioElement|null>(null);
 const [paused,setPaused]=useState(false);
 useEffect(()=>{
   const audio=initialAudio||new Audio("/historias-biblicas/historia-"+String(index+1).padStart(2,"0")+".mp3");
   narration.current=audio;
   const ended=()=>{setSeconds(s=>Math.max(s,30));setPaused(true)};
   const failed=()=>{setAudioError(true);setPaused(true)};
   audio.addEventListener("ended",ended);audio.addEventListener("error",failed);
   void audio.play().then(()=>setPaused(false)).catch(()=>setPaused(true));
   return()=>{audio.pause();audio.removeEventListener("ended",ended);audio.removeEventListener("error",failed);};
 },[index,initialAudio]);
 const rewardDay=index<2?"2026-12-15": "2026-12-16";
 const rewardKey="activity:story:"+rewardDay+":"+index;
 useEffect(()=>{const t=setInterval(()=>{if(document.visibilityState==="visible")setSeconds(s=>s+1)},1000);return()=>clearInterval(t)},[]);
 useEffect(()=>{setFinished(hasClaimed(rewardKey));},[rewardKey]);
 useEffect(()=>{if(seconds>=30&&fills>=5&&!finished){awardProgress(rewardKey,5,true,"Leitura e pintura concluídas!");setFinished(true)}},[seconds,fills,rewardKey,finished]);
 useEffect(()=>{const img=new Image();img.onerror=()=>setError(true);img.src=drawing(index);return()=>{img.onerror=null}},[index]);
 return <article className="mx-auto min-h-full w-full max-w-xl space-y-4 px-4 pb-28 pt-20 sm:pt-24" style={{background:"linear-gradient(180deg,#34234d,#55436e 30%,#6b597f 40%,#83728f 50%,#a99ab5 100%)"}}>
 <header className="mx-auto w-full border-0 bg-transparent p-0 shadow-none rounded-none"><img src={banner(index)} alt={story.title} className="block w-full h-auto object-contain"/><h1 className="sr-only">{story.title}</h1><p className="mt-2 text-center font-bold text-amber-100">{story.verse}</p></header>
 <div className="flex justify-end">{audioError?<span className="text-xs">Narração indisponível.</span>:<button type="button" className="bg-transparent text-white p-2 text-xl" aria-label={paused?"Reproduzir narração":"Pausar narração"} onClick={()=>{const audio=narration.current;if(!audio)return;if(audio.paused){void audio.play().then(()=>setPaused(false)).catch(()=>setPaused(true));}else{audio.pause();setPaused(true);}}}>{paused?"🔊":"⏸"}</button>}</div>
 <section className="rounded-2xl bg-white/95 p-5 text-lg leading-relaxed text-violet-950"><p className="whitespace-pre-line">{story.text}</p><p className="mt-4 rounded-xl bg-amber-100 p-3 font-bold text-amber-950">{story.lesson}</p></section>
 <section><h2 className="text-center text-2xl font-black text-white">Vamos colorir?</h2>{error?<p role="alert">Não foi possível carregar o desenho original.</p>:<ColoringCanvas image={drawing(index)} title={story.title} id={"historia-original-v2-"+index} storyMode onPaint={()=>setFills(n=>n+1)}/>}</section>
 <p role="status" className="rounded-xl bg-violet-950/80 p-3 text-center text-sm">{finished?"✓ Atividade premiada": "Leia e pinte o desenho para ganhar 5 moedinhas!"}</p>
 </article>
}
