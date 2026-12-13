import { submitActivityExperience } from "@/lib/submitActivityExperience";
import { useEffect, useRef, useState } from "react";
import { BookOpen, CheckCircle2, ChevronRight, Sparkles } from "lucide-react";
import { awardProgress } from "@/hooks/useCoins";
import { COINS } from "@/data/coinRewards";

const verses = [
 { reference:"Salmo 23:1", before:"O Senhor é o meu", after:"; nada me faltará.", answer:"Pastor", options:["Pastor","Amigo","Rei"], explanation:"Davi compara Deus a um pastor que cuida, protege e guia suas ovelhas. Deus também cuida de nós." },
 { reference:"Salmo 119:105", before:"Lâmpada para os meus pés é a tua", after:", e luz para o meu caminho.", answer:"palavra", options:["palavra","coroa","casa"], explanation:"A Palavra de Deus nos orienta, assim como uma luz ilumina nosso caminho." },
 { reference:"Filipenses 4:13", before:"Tudo posso naquele que me", after:".", answer:"fortalece", options:["fortalece","esconde","esquece"], explanation:"Podemos confiar na força que Cristo nos dá para enfrentar os desafios." },
 { reference:"1 João 4:8", before:"Deus é", after:".", answer:"amor", options:["amor","ouro","vento"], explanation:"O amor faz parte de quem Deus é. Podemos demonstrá-lo cuidando das pessoas." },
 { reference:"Gênesis 1:1", before:"No princípio, criou Deus os céus e a", after:".", answer:"terra", options:["terra","arca","estrela"], explanation:"A Bíblia começa contando que Deus é o Criador dos céus e da terra." },
];
export default function CompleteVersiculo({onClose}:{onClose:()=>void}) {
 const xpAnswers=useRef<string[]>([]);
 const [step,setStep]=useState(-1);
 const [selected,setSelected]=useState<string|null>(null);
 const [completed,setCompleted]=useState(false);
 const verse=verses[Math.max(0,Math.min(step,verses.length-1))];
 const correct=selected===verse.answer;
 const illustrations=["🐑","🕯️","💪","💗","🌍"];
 const options=[...verse.options.slice((step+3)%3),...verse.options.slice(0,(step+3)%3)];
 useEffect(()=>{
  const handle=(e:Event)=>{e.preventDefault();onClose();};
  window.addEventListener("lemos:back",handle);
  window.dispatchEvent(new CustomEvent("lemos:lia-context",{detail:"Complete o Versículo: escolha a palavra que falta na passagem bíblica."}));
  return ()=>{window.removeEventListener("lemos:back",handle);window.dispatchEvent(new CustomEvent("lemos:lia-context",{detail:null}));};
 },[onClose]);
 const next=()=>{
  if(!correct||selected===null||step<0||step>=verses.length)return;
  xpAnswers.current[step]=selected;
  if(step===verses.length-1){
   if(!completed){awardProgress("activity:complete-versiculo",COINS.quiz,true,"Versículos completados!");setCompleted(true);void submitActivityExperience("complete-versiculo",[...xpAnswers.current]);}
   setStep(verses.length);
  } else {setStep(s=>s+1);setSelected(null);}
 };
 return <section className="fixed inset-x-0 bottom-[calc(70px+env(safe-area-inset-bottom,0px))] top-[85px] z-[60] overflow-y-auto bg-gradient-to-b from-sky-200 via-violet-100 to-amber-100 px-3 py-4 text-indigo-950">
  <div className="pointer-events-none absolute inset-0 overflow-hidden text-4xl opacity-40" aria-hidden="true"><span className="absolute left-[5%] top-[12%]">☁️</span><span className="absolute right-[5%] top-[22%]">⭐</span><span className="absolute left-[8%] top-[65%]">✨</span><span className="absolute right-[8%] top-[80%]">🌈</span></div>
  <div className="relative mx-auto max-w-2xl">
   <header className="rounded-[28px] border-4 border-white bg-gradient-to-r from-violet-600 to-indigo-700 px-4 py-4 text-center text-white shadow-lg">
    <div className="flex items-center justify-center gap-2"><BookOpen className="h-8 w-8 text-yellow-300"/><h1 className="text-xl font-black sm:text-3xl">Complete o Versículo</h1></div>
    <p className="mt-1 text-sm font-bold text-yellow-100">Uma aventura pela Palavra de Deus!</p>
   </header>
   {step===-1 ? <div className="mt-4 rounded-[32px] border-4 border-yellow-300 bg-white p-6 text-center shadow-xl"><div className="text-7xl" aria-hidden="true">📖✨</div><h2 className="mt-3 text-2xl font-black text-violet-800">Qual palavra está faltando?</h2><p className="mt-3 text-lg font-semibold">Descubra a palavra certa em cinco versículos e aprenda mais sobre Deus!</p><div className="mx-auto mt-4 w-fit rounded-full bg-yellow-100 px-5 py-2 font-black text-amber-900">🪙 Até {COINS.quiz} moedinhas</div><button onClick={()=>setStep(0)} className="mt-5 w-full rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 px-6 py-4 text-xl font-black text-white shadow">Vamos começar! <ChevronRight className="inline"/></button></div> :
   step>=verses.length ? <div className="mt-4 rounded-[32px] border-4 border-yellow-400 bg-white p-6 text-center shadow-xl"><span className="text-7xl">🏆</span><h2 className="mt-3 text-3xl font-black text-violet-800">Parabéns, estrelinha!</h2><p className="mt-3 text-lg">Você completou os cinco versículos!</p><p className="mt-3 font-bold text-emerald-700">Premiação conforme as regras do site.</p><button onClick={()=>{xpAnswers.current=[];setCompleted(false);setSelected(null);setStep(0);}} className="mt-5 w-full rounded-2xl bg-violet-600 px-5 py-3 font-black text-white">Refazer desafio</button></div> :
   <div className="mt-4 rounded-[32px] border-4 border-white bg-white/95 p-4 text-center shadow-xl sm:p-6">
    <div className="flex items-center justify-between gap-2"><span className="rounded-full bg-violet-100 px-3 py-2 text-sm font-black text-violet-800">Versículo {step+1} de {verses.length}</span><span className="font-bold text-amber-700">⭐ {step}/{verses.length}</span></div>
    <div className="mt-3 flex gap-2" aria-label="Progresso">{verses.map((_,i)=><div key={i} className={`h-3 flex-1 rounded-full ${i<step?"bg-emerald-500":i===step?"bg-yellow-400":"bg-violet-100"}`}/>)}</div>
    <div className="mt-4 rounded-3xl border-2 border-amber-200 bg-gradient-to-b from-yellow-50 to-orange-50 p-4">
     <div className="mb-2 text-6xl" aria-hidden="true">{illustrations[step]}</div>
     <p className="text-sm font-black uppercase tracking-wide text-violet-700">{verse.reference}</p>
     <p className="mt-3 text-2xl font-black leading-relaxed sm:text-3xl">“{verse.before} <span className={`inline-block min-w-[90px] rounded-xl border-2 border-dashed px-2 ${selected&&correct?"border-emerald-500 bg-emerald-100 text-emerald-800":"border-violet-400 bg-white text-violet-700"}`}>{selected&&correct?verse.answer:"?"}</span>{verse.after}”</p>
    </div>
    <p className="mt-4 font-bold text-violet-800">Toque na palavra que falta!</p>
    <div className="mt-3 grid gap-3 sm:grid-cols-3">{options.map((option,i)=><button key={option} disabled={selected!==null} onClick={()=>setSelected(option)} className={`min-h-14 rounded-2xl border-2 border-b-4 px-3 py-3 text-xl font-black transition active:translate-y-1 ${selected===option?(correct?"border-emerald-700 bg-emerald-500 text-white":"border-red-700 bg-red-500 text-white"):["border-sky-400 bg-sky-100 text-sky-900","border-violet-400 bg-violet-100 text-violet-900","border-orange-400 bg-orange-100 text-orange-900"][i]}`}>{option}</button>)}</div>
    {selected&&<div aria-live="polite" className={`mt-4 rounded-2xl border-2 p-4 text-left ${correct?"border-emerald-300 bg-emerald-50":"border-rose-200 bg-rose-50"}`}><p className={`flex items-center gap-2 text-xl font-black ${correct?"text-emerald-700":"text-rose-700"}`}>{correct?<CheckCircle2/>:<Sparkles/>}{correct?"Muito bem, estrelinha!":"Quase lá! Tente novamente."}</p>{correct?<><p className="mt-2 text-base leading-relaxed">{verse.explanation}</p><button onClick={next} className="mt-4 w-full rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 px-5 py-3 font-black text-white">{step===verses.length-1?"Concluir atividade":"Próximo versículo"} <ChevronRight className="inline"/></button></>:<button onClick={()=>setSelected(null)} className="mt-3 w-full rounded-2xl bg-amber-400 px-5 py-3 font-black">Tentar outra palavra</button>}</div>}
   </div>}
  </div>
 </section>;
}
