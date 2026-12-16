import { useEffect,useState,useRef } from "react";
import { awardProgress,hasClaimed } from "@/hooks/useCoins";
import ColoringCanvas from "@/components/DevotionalColoring";
import { useSearchParams } from "react-router-dom";
const stories=[{"title":"A Criação do Mundo","verse":"Gênesis 1–2","text":"Oi estrelinha!\n\nVocê sabe como o mundo foi criado ?\n\nFoi Deus quem fez tudo com muito amor !\n\nEm seis dias, criou a luz, o céu, o mar, as plantinhas, o sol, a lua, as estrelinhas e os animaizinhos !\n\nPor último, criou o homem e a mulher, e os fez semelhante a ele !\n\nDeus viu que tudo era muito bom ! No sétimo dia descansou.\n\nSabe estrelinha assim como Deus cuida da natureza ele também cuida de você !\n\nEle deixou esta missãozinha para você !\n\nCuide das plantinhas, dos animais e agradeça sempre a Deus !\n\nVamos orar juntinhos ?\n\nQuerido Deus, obrigado por criar um mundo tão lindo e por cuidar de mim. Ajuda-me a cuidar do papai, da mamãe, do vovô, da vovó e de tudo com carinho !\n\nAmém !\n\nAgora vamos colorir !\n\nEscolha suas cores favoritas, deixe a criação de Deus bem linda e conquiste cinco moedinhas !","lesson":"Cuide da criação de Deus com amor."},{"title":"Adão e Eva no Jardim do Éden","verse":"Gênesis 2–3","text":"Olá estrelinha!\r\n\r\nVamos conhecer mais uma linda história da Bíblia?\r\n\r\nDeus criou Adão e Eva e colocou os dois em um lindo jardim, cheio de arvorezinhas, frutinhas e animaizinhos.\r\n\r\nDeus passeava pelo jardim e conversava com Adão todas as tardes.\r\n\r\nUm dia, Deus disse:\r\n\r\n— Vocês podem comer todas as frutinhas de qualquer árvore, menos a frutinha daquela árvore que está ali no meio do jardim!\r\n\r\nMas a serpente enganou Eva, a fez comer e oferecer ao Adão, juntos comeram o fruto proibido.\r\n\r\nFoi assim que pela desobediência, o pecado entrou no mundo!\r\n\r\nMesmo assim, Deus continuou amando os dois e prometeu enviar alguém para vencer o mal.\r\n\r\nSabe estrelinha ! Deus nos ensina porque nos ama e quer nos proteger!\r\n\r\nE aqui vai a sua missãozinha!\r\n\r\nOuça, respeite e obedeça aos seus pais, a seus avós e a seus professores com muito carinho!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, obrigado por me amar e cuidar de mim.\r\n\r\nAjuda-me a ouvir a Tua voz, fazer boas escolhas e respeitar as pessoas.\r\n\r\nAmém!\r\n\r\nAgora vamos colorir !\r\n\r\nEscolha suas cores favoritas, deixe o Jardim do Éden bem lindo e conquiste suas cinco moedinhas!","lesson":"Deus nos ensina a escolher o que é certo."},{"title":"A Arca de Noé","verse":"Gênesis 6–9","text":"Oi estrelinha !\r\n\r\nHoje vamos conhecer a história de Noé !\r\n\r\nNaquela época as pessoas estavam fazendo muitas coisas erradas, e com isso Deus ficou muito triste.\r\n\r\nComo Noé amava e obedecia a Deus, Deus pediu para que Noé construísse uma grande arca para salvar sua família e os animaizinhos.\r\n\r\nNoé obedeceu, e choveu durante 40 dias e 40 noites !\r\n\r\nQuando a água baixou, Deus colocou um lindo arco-íris no céu, como sinal de Sua promessa !\r\n\r\nSabe estrelinha, assim como Noé, devemos confiar em Deus e obedecer aos Seus ensinamentos !\r\n\r\nTenho uma missãozinha para você !\r\n\r\nSempre obedeça ao seu papai, à sua mamãe, aos seus avós e aos seus professores em tudo o que for certo !\r\n\r\nVamos agora orar juntinhos ?\r\n\r\nQuerido Deus, ajuda-me a obedecer ao Senhor, a mamãe ao papai e aos meus vovozinhos .\r\n\r\nObrigado pelo Teu amor e por Tuas promessas !\r\n\r\nAmém!\r\n\r\nAgora é a hora de colorir !\r\n\r\nEscolha suas cores favoritas, deixe a arca de Noé bem linda e conquiste cinco moedinhas !","lesson":"Confie em Deus e obedeça aos Seus ensinamentos."},{"title":"A Torre de Babel","verse":"Gênesis 11","text":"Olá estrelinha ! vamos a mais uma historinha\r\n\r\nVocê sabia que antigamente todas as pessoas falavam a mesma língua ? verdade !\r\n\r\nMas um dia, resolveram construir uma torre tão alta que chegasse ao céu ! Queriam ficar famosas e importantes como Deus.\r\n\r\nMas Deus viu que seus corações estavam cheios de orgulho !\r\n\r\nEntão, fez com que cada um falasse línguas diferentes. Ninguém mais se entendia, e a construção parou !\r\n\r\nFoi assim que as pessoas se espalharam pelo mundo e assim passaram a falar línguas diferentes !\r\n\r\nSabe estrelinha, Deus quer que sejamos humildes e usemos nossos talentos para fazer o bem !\r\n\r\nTenho uma missãozinha para você !\r\n\r\nCompartilhe o amor de Deus com seus amiguinhos, mesmo que eles sejam diferentes de você !\r\n\r\nVamos orar juntinhos ?\r\n\r\nQuerido Deus, ajuda-me a ter um coração humilde, amar as pessoas e usar meus talentos para fazer o bem !\r\n\r\nAmém !\r\n\r\nAgora vamos colorir !\r\n\r\nEscolha suas cores favoritas, deixe a Torre de Babel bem linda e conquiste cinco moedinhas!","lesson":"Use seus talentos para fazer o bem com humildade."},{"title":"O Chamado de Abraão","verse":"Gênesis 12","text":"Olá estrelinha!\r\n\r\nHoje vamos conhecer a história de Abraão!\r\n\r\nUm dia, Deus pediu que Abraão viajasse para uma nova terra.\r\n\r\nAbraão tinha 75 anos e nem sabia para onde iria, mas confiou em Deus e obedeceu!\r\n\r\nDeus prometeu abençoá-lo e guiar seus passos!\r\n\r\nSabe estrelinha? Deus também cuida de você e quer guiar o seu caminho!\r\n\r\nTenho uma missãozinha para você!\r\n\r\nConfie em Deus e obedeça aos Seus ensinamentos!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, ajuda-me a confiar no Senhor e a obedecer sempre com muito amor!\r\n\r\nAmém!\r\n\r\nAgora vamos colorir!\r\n\r\nEscolha suas cores favoritas, deixe a história de Abraão bem linda e conquiste cinco moedinhas!","lesson":"Confie em Deus e obedeça aos Seus ensinamentos."},{"title":"Isaque","verse":"Gênesis 21–26","text":"Olá estrelinha!\r\n\r\nHoje vamos conhecer a história de Abraão!\r\n\r\nUm dia, Deus pediu que Abraão viajasse para uma nova terra.\r\n\r\nAbraão tinha 75 anos e nem sabia para onde iria, mas confiou em Deus e obedeceu!\r\n\r\nDeus prometeu abençoá-lo e guiar seus passos!\r\n\r\nSabe estrelinha? Deus também cuida de você e quer guiar o seu caminho!\r\n\r\nTenho uma missãozinha para você!\r\n\r\nConfie em Deus e obedeça aos Seus ensinamentos!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, ajuda-me a confiar no Senhor e a obedecer sempre com muito amor!\r\n\r\nAmém!\r\n\r\nAgora vamos colorir!\r\n\r\nEscolha suas cores favoritas, deixe a história de Abraão bem linda e conquiste cinco moedinhas!","lesson":"Deus sempre cumpre Suas promessas."},{"title":"Jacó","verse":"Gênesis 25–36","text":"Olá estrelinha! olha eu aqui de novo!\r\n\r\nVamos conhecer mais uma linda história da Bíblia?\r\n\r\nJacó era filho de Isaque e Rebeca e tinha um irmão gêmeo chamado Esaú.\r\n\r\nUm dia, Jacó fez uma escolha errada e precisou sair de casa.\r\n\r\nDurante a viagem, teve um sonho maravilhoso!\r\n\r\nViu uma grande escada que chegava até o céu, com anjinhos subindo e descendo!\r\n\r\nDeus falou com Jacó e prometeu estar sempre com ele!\r\n\r\nSabe estrelinha! Mesmo quando erramos, Deus continua nos amando e nos ensina a fazer o que é certo!\r\n\r\nEsta é a sua missãozinha de hoje!\r\n\r\nConverse com Deus todos os dias e confie sempre nele!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, obrigado por estar sempre comigo! Ajuda-me a fazer boas escolhas e a confiar em Ti!\r\n\r\nAmém!\r\n\r\nAgora vamos colorir!\r\n\r\nEscolha suas cores favoritas, deixe o sonho de Jacó bem lindinho e conquiste as suas cinco moedinhas!","lesson":"Deus está sempre com você. Confie nEle!"},{"title":"José vendido","verse":"Gênesis 37:1–28","text":"Vamos conhecer mais uma linda história da Bíblia?\r\n\r\nJosé era um menino muito amado por seu papai, Jacó, que lhe deu uma linda roupinha colorida!\r\n\r\nMas seus irmãos ficaram com inveja e fizeram algo muito mal e errado a ele.\r\n\r\nColocaram José em um poço vazio e depois o venderam para alguns viajantes que estavam a caminho do Egito.\r\n\r\nJosé ficou longe de sua família, mas Deus nunca o abandonou!\r\n\r\nDeus tinha um plano maravilhoso para sua vida!\r\n\r\nSabe estrelinha! Mesmo em momentos difíceis, Deus está sempre cuidando de nós!\r\n\r\nDeus deixou esta missãozinha para você!\r\n\r\nSeja bondoso não tenha inveja e trate seus irmãos e amiguinhos com muito amor, cuide deles!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, ajuda-me a ser bondoso e a confiar sempre em Ti, mesmo nos momentos mais difíceis!\r\n\r\nAmém!\r\n\r\nAgora vamos colorir!\r\n\r\nUse aquelas suas cores favoritas e deixe o desenho de José bem lindinho e conquiste cinco moedinhas!","lesson":"Deus cuida de nós mesmo nos momentos difíceis."},{"title":"José governador","verse":"Gênesis 41:37–57","text":"Olá estrelinha! que bom rever você aqui!\r\n\r\nVamos a mais uma linda história Bíblica? Esta é demais de lindinha!\r\n\r\nCerto dia o Faraó rei do Egito, teve um sonho misterioso!\r\n\r\nEntão Deus ajudou a José a entender aquele sonho que importunava tanto o faraó.\r\n\r\nJosé explicou ao faraó que haveria um tempo com muita comidinha e outro com muita fome!\r\n\r\nO Faraó ficou tão admirado que fez de José o governador do Egito!\r\n\r\nEntão José guardou muitas comidinhas e quando a fome chegou ele pôde até ajudar as muitas pessoas do Egito!\r\n\r\nViu? Deus tinha um plano maravilhoso para José e também tem um plano especial para você!\r\n\r\nE ele deixou esta missãozinha para você!\r\n\r\nSeja responsável, compartilhe o que tem e ajude quem precisa!\r\n\r\nVamos orar juntinhos?\r\n\r\nQuerido Deus, obrigado por cuidar de mim! Ensina-me a ser bondoso e a ajudar as pessoas que eu conheço!\r\nprincipalmente aqueles que vivem comigo!\r\n\r\nAmém!\r\n\r\nHora da baguncinha com as cores!\r\n\r\nEscolha as cores que você mais gosta as suas mais favoritas e deixe José o governador bem lindinho e conquiste também suas cinco moedinhas!","lesson":"Seja responsável e ajude quem precisa."}];
const rewardKeyFor=(i:number)=>"activity:story:"+(i<2?"2026-12-15":i<4?"2026-12-16":i<6?"2026-12-17":i<8?"2026-12-18":"2026-12-19")+":"+i;
const drawing=(i:number)=>i===0?"/historias-biblicas/colorir-historia-01.png?v=cc33d4bb":i===1?"/historias-biblicas/colorir-historia-02.webp?v=f4327207":"/historias-biblicas/colorir-historia-"+String(i+1).padStart(2,"0")+".webp";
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

export default function HistoriasBiblicas(){
 const [params,setParams]=useSearchParams();
 const raw=params.get("historia");
 const selected=raw===null?null:Number(raw)-1;
 const opened=selected!==null&&Number.isInteger(selected)&&selected>=0&&selected<stories.length?selected:null;
 const [completed,setCompleted]=useState(()=>stories.map((_,i)=>hasClaimed(rewardKeyFor(i))));
 useEffect(()=>{const sync=()=>setCompleted(stories.map((_,i)=>hasClaimed(rewardKeyFor(i))));sync();window.addEventListener("lemos:coins",sync);window.addEventListener("storage",sync);return()=>{window.removeEventListener("lemos:coins",sync);window.removeEventListener("storage",sync);};},[opened]);
 const carouselRef=useRef<HTMLDivElement>(null);
 const move=(dir:number)=>{const el=carouselRef.current;const item=el?.firstElementChild;if(el&&item)el.scrollBy({left:dir*(item.getBoundingClientRect().width+8),behavior:"smooth"});};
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
 useEffect(()=>{const back=(e:Event)=>{if(opened!==null){e.preventDefault();setParams({}, {replace:true})}};window.addEventListener("lemos:back",back);return()=>window.removeEventListener("lemos:back",back)},[opened,setParams]);
 return <main className="fixed inset-x-0 top-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-30 overflow-y-auto bg-[#241238] text-white">
 {opened===null?<div className="relative isolate flex min-h-full flex-col justify-end"><img src="/Lemos-fundo-9x16.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center"/><div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-black/65 to-transparent"/><div className="relative mx-auto w-full max-w-4xl min-w-0 px-3 pt-20 pb-12"><div className="flex items-center gap-1"><button type="button" aria-label="História anterior" onClick={()=>move(-1)} className="shrink-0 rounded-full bg-blue-900/90 w-9 h-9 text-2xl">‹</button><div ref={carouselRef} className="flex w-full min-w-0 flex-nowrap gap-2 overflow-x-auto snap-x snap-mandatory overscroll-x-contain pb-3">{stories.map((story,i)=><button key={i} onClick={()=>open(i)} className="shrink-0 w-[calc(50%-4px)] sm:w-[calc(33.333%-6px)] aspect-[2/1] snap-start border-0 bg-transparent p-0 shadow-none rounded-none transition-transform active:scale-95" aria-label={"História "+(i+1)+": "+story.title+(completed[i]?" (concluída)":"")}><StoryButtonArt index={i} title={story.title} completed={completed[i]}/></button>)}</div><button type="button" aria-label="Próxima história" onClick={()=>move(1)} className="shrink-0 rounded-full bg-blue-900/90 w-9 h-9 text-2xl">›</button></div></div></div>: <StoryPage key={opened} index={opened} initialAudio={audioRef.current}/>}
 </main>
}
function StoryPage({index,initialAudio}:{index:number;initialAudio:HTMLAudioElement|null}){
 const story=stories[index];
 const [seconds,setSeconds]=useState(0),[fills,setFills]=useState(0),[audioError,setAudioError]=useState(false),[error,setError]=useState(false),[finished,setFinished]=useState(()=>hasClaimed(rewardKeyFor(index)));
 const narration=useRef<HTMLAudioElement|null>(null);
 const [paused,setPaused]=useState(false);
 const [activeWord,setActiveWord]=useState(-1);
 const wordRef=useRef<HTMLSpanElement|null>(null);
 const tokens=story.text.split(/(\s+)/);
 const count=tokens.filter(t=>t.trim()).length;
 useEffect(()=>{
   const timer=window.setInterval(()=>{const a=narration.current;setActiveWord(a&&!a.paused&&Number.isFinite(a.duration)&&a.duration>0?Math.min(count-1,Math.floor(a.currentTime/a.duration*count)):-1);},80);
   return()=>clearInterval(timer);
 },[count]);
 useEffect(()=>{if(activeWord>=0){const el=wordRef.current;if(el){const rect=el.getBoundingClientRect();if(rect.top<90||rect.bottom>window.innerHeight-110)el.scrollIntoView({block:"center",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}}},[activeWord]);
 useEffect(()=>{
   const audio=initialAudio||new Audio("/historias-biblicas/historia-"+String(index+1).padStart(2,"0")+".mp3");
   narration.current=audio;
   const ended=()=>{setSeconds(s=>Math.max(s,30));setPaused(true)};
   const failed=()=>{setAudioError(true);setPaused(true)};
   audio.addEventListener("ended",ended);audio.addEventListener("error",failed);
   void audio.play().then(()=>setPaused(false)).catch(()=>setPaused(true));
   return()=>{audio.pause();audio.removeEventListener("ended",ended);audio.removeEventListener("error",failed);};
 },[index,initialAudio]);
 const rewardKey=rewardKeyFor(index);
 useEffect(()=>{const t=setInterval(()=>{if(document.visibilityState==="visible")setSeconds(s=>s+1)},1000);return()=>clearInterval(t)},[]);
 useEffect(()=>{setFinished(hasClaimed(rewardKey));},[rewardKey]);
 useEffect(()=>{if(seconds>=30&&fills>=5&&!finished){awardProgress(rewardKey,5,true,"Leitura e pintura concluídas!");setFinished(true)}},[seconds,fills,rewardKey,finished]);
 useEffect(()=>{const img=new Image();img.onerror=()=>setError(true);img.src=drawing(index);return()=>{img.onerror=null}},[index]);
 return <article className="mx-auto min-h-full w-full max-w-xl space-y-4 px-4 pb-28 pt-20 sm:pt-24" style={{background:"linear-gradient(180deg,#34234d,#55436e 30%,#6b597f 40%,#83728f 50%,#a99ab5 100%)"}}>
 <header className="mx-auto w-full border-0 bg-transparent p-0 shadow-none rounded-none"><img src={banner(index)} alt={story.title} className="block w-full h-auto object-contain"/><h1 className="sr-only">{story.title}</h1><p className="mt-2 text-center font-bold text-amber-100">{story.verse}</p></header>
 <div className="flex justify-end">{audioError?<span className="text-xs">Narração indisponível.</span>:<button type="button" className="bg-transparent text-white p-2 text-xl" aria-label={paused?"Reproduzir narração":"Pausar narração"} onClick={()=>{const audio=narration.current;if(!audio)return;if(audio.paused){void audio.play().then(()=>setPaused(false)).catch(()=>setPaused(true));}else{audio.pause();setPaused(true);}}}>{paused?"🔊":"⏸"}</button>}</div>
 <section className="rounded-2xl bg-white/95 p-5 text-lg leading-relaxed text-violet-950"><style>{`@keyframes storyWordJump{0%{transform:translateY(0) scale(1)}45%{transform:translateY(-5px) scale(1.16)}100%{transform:translateY(-2px) scale(1.08)}} .story-word-active{display:inline-block;color:#b45309;font-weight:700;text-shadow:0 0 8px #ffdc73;animation:storyWordJump .35s ease-out both}@media(prefers-reduced-motion:reduce){.story-word-active{animation:none}}`}</style><p className="whitespace-pre-line">{(()=>{let n=-1;return tokens.map((token,j)=>{if(!token.trim())return token;const active=++n===activeWord;return <span key={j} ref={active?wordRef:undefined} className={active?"story-word-active":undefined}>{token}</span>})})()}</p><p className="mt-4 rounded-xl bg-amber-100 p-3 font-bold text-amber-950">{story.lesson}</p></section>
 <section><h2 className="text-center text-2xl font-black text-white">Vamos colorir?</h2>{error?<p role="alert">Não foi possível carregar o desenho original.</p>:<ColoringCanvas image={drawing(index)} title={story.title} id={"historia-original-v2-"+index} storyMode onPaint={()=>setFills(n=>n+1)}/>}</section>
 <p role="status" className="rounded-xl bg-violet-950/80 p-3 text-center text-sm">{finished?"✓ Atividade premiada": "Leia e pinte o desenho para ganhar 5 moedinhas!"}</p>
 </article>
}
