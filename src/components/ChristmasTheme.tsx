import VideoSideActions from "@/components/VideoSideActions";
import {useEffect,useState} from "react";
import {createPortal} from "react-dom";
import {useLocation} from "react-router-dom";
import {supabase} from "@/integrations/supabase/client";
export type Theme = {enabled:boolean;starts:string;ends:string;stars:boolean;lights:boolean;snow:boolean;invitation:boolean};
// Programação confirmada em produção; usada apenas até a configuração remota
// chegar, ou se houver falha temporária de conexão. A desativação salva tem prioridade.
const scheduledTheme: Theme = {enabled:true,starts:"2026-12-21",ends:"2026-12-25",stars:true,lights:true,snow:true,invitation:false};
const themeCacheKey = "lemos:christmas:theme:v1";
function cachedTheme(): Theme {
 try {
   const raw=localStorage.getItem(themeCacheKey);
   if(raw){const t=JSON.parse(raw) as Theme;if(typeof t.enabled==="boolean"&&typeof t.starts==="string"&&typeof t.ends==="string")return t;}
 }catch{}
 return scheduledTheme;
}
function brazilDay(): string {
 const parts=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
 const get=(type:string)=>parts.find(p=>p.type===type)?.value||"";
 return get("year")+"-"+get("month")+"-"+get("day");
}
export const readTheme = async () => {
 const {data,error}=await (supabase as any).from("seasonal_theme").select("enabled,starts,ends,stars,lights,snow,invitation").eq("id",1).single();
 if(error || !data) throw error || new Error("Configuração natalina não encontrada");
 return data as Theme;
};
export default function ChristmasTheme(){
 const [theme,setTheme]=useState<Theme>(cachedTheme);
 const [open,setOpen]=useState(false);
 const defaultVideo="/videos/tematicos/Nasceu%20o%20Rei.mp4";
 const [video,setVideo]=useState(defaultVideo);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{if(!open)return;document.body.classList.add("lemos-video-playing");const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};window.addEventListener("keydown",close);return()=>{document.body.classList.remove("lemos-video-playing");window.removeEventListener("keydown",close);};},[open]);
 const [fallback,setFallback]=useState(false);
 const play=()=>{setVideo(localStorage.getItem("lemos_christmas_video")||defaultVideo);setFallback(false);setFailed(false);setOpen(true);};
 const [day,setDay]=useState(brazilDay);
 const {pathname}=useLocation();
 useEffect(()=>{let alive=true;const refresh=async()=>{setDay(brazilDay());try{const t=await readTheme();if(alive){setTheme(t);try{localStorage.setItem(themeCacheKey,JSON.stringify(t));}catch{}}}catch{/* Preserva a configuração anterior em falhas temporárias. */}};void refresh();const timer=setInterval(refresh,60000);window.addEventListener("lemos:seasonal",refresh);return()=>{alive=false;clearInterval(timer);window.removeEventListener("lemos:seasonal",refresh);};},[]);
 if(!theme?.enabled||day<theme.starts||day>theme.ends||["/config","/lemosplay","/louvores","/musicas"].includes(pathname))return null;
 return <><div className="lemos-christmas" style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:90,overflow:"hidden"}}>
 <style>{`@keyframes christmasFall{from{transform:translate3d(0,-36px,0) rotate(0deg)}to{transform:translate3d(0,110dvh,0) rotate(140deg)}} @keyframes christmasSnowFall{0%{transform:translate3d(0,-36px,0) rotate(0deg)}33%{transform:translate3d(18px,35dvh,0) rotate(35deg)}66%{transform:translate3d(-12px,70dvh,0) rotate(-20deg)}100%{transform:translate3d(6px,110dvh,0) rotate(90deg)}} @keyframes christmasGlow{0%,100%{opacity:.95;transform:scale(1)}50%{opacity:.5;transform:scale(.82)}} .lemos-christmas i{position:absolute;top:-36px;font-style:normal;animation:christmasFall 18s linear infinite;opacity:.65;pointer-events:none} .lemos-christmas .christmas-snowflake{animation-name:christmasSnowFall;text-shadow:0 0 3px #edfaff,0 0 6px #87c9ff;opacity:.85} .lemos-christmas b{animation:christmasGlow 3s ease-in-out infinite;flex:0 0 21px} @media(max-width:359px){.christmas-lights b:nth-child(n+14){display:none}} @media(prefers-reduced-motion:reduce){.lemos-christmas i{display:none}.lemos-christmas b{animation:none}} .lemos-tab-hidden .lemos-christmas *{animation-play-state:paused!important} :fullscreen .lemos-christmas{display:none} @keyframes christmasGreetingGlow{0%,100%{text-shadow:0 1px 1px #fff8d9,0 0 5px #fff8cb,0 0 10px #ffc84b,0 2px 4px #54121b}50%{text-shadow:0 1px 1px #fff8d9,0 0 9px #fff8cb,0 0 17px #ffce56,0 2px 4px #54121b}} .christmas-greeting{position:absolute;bottom:78px;left:6px;right:6px;text-align:center;font-size:clamp(17px,2.7vw,27px);line-height:1.2;font-weight:900;letter-spacing:.01em;color:#bb112b;-webkit-text-stroke:.55px #fff1c1;text-shadow:0 1px 1px #fff8d9,0 0 5px #fff8cb,0 0 10px #ffc84b,0 2px 4px #54121b;animation:christmasGreetingGlow 3s ease-in-out infinite;pointer-events:none} @media(prefers-reduced-motion:reduce){.christmas-greeting{animation:none}}`}</style>
 {pathname==="/"&&<div className="christmas-sleigh"><style>{`@keyframes sleighRight{0%{transform:translateX(-100%) translateY(0)}20%{transform:translateX(10vw) translateY(-8px)}40%,100%{transform:translateX(100vw) translateY(0)}} @keyframes sleighLeft{0%,50%{transform:translateX(100vw)}70%{transform:translateX(30vw) translateY(8px)}90%,100%{transform:translateX(-100%)}} .christmas-sleigh img{pointer-events:auto;cursor:pointer;position:absolute;top:clamp(90px,15dvh,150px);left:0;width:min(76vw,480px);height:auto;animation-duration:36s;animation-timing-function:linear;animation-iteration-count:infinite;will-change:transform;border:0!important;outline:0!important;box-shadow:none!important;-webkit-tap-highlight-color:transparent} .christmas-sleigh img:focus{outline:0!important;border:0!important;box-shadow:none!important} .christmas-sleigh img:focus-visible{filter:drop-shadow(0 0 7px #ffd45b)} @media(prefers-reduced-motion:reduce){.christmas-sleigh img{animation:none!important;left:50%;transform:translateX(-50%)} .christmas-sleigh img:last-child{display:none}}`}</style><img src="/images/noel-direita.webp" alt="Assistir Nasceu o Rei" role="button" tabIndex={0} onClick={play} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();play();}}} style={{animationName:"sleighRight"}} onError={e=>{e.currentTarget.style.display="none"}}/><img src="/images/noel-esquerda.webp" alt="Assistir Nasceu o Rei" role="button" tabIndex={0} onClick={play} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();play();}}} style={{animationName:"sleighLeft"}} onError={e=>{e.currentTarget.style.display="none"}}/></div>}
 {pathname==="/"&&theme.invitation&&<img src="/images/Aviso-Tren%C3%B3.webp" alt="Clique no Trenó e Veja" style={{position:"absolute",top:8,left:"50%",transform:"translateX(-50%)",width:"min(92vw,680px)",height:"auto"}}/>}
 {theme.lights&&<div className="christmas-lights" style={{display:"flex",justifyContent:"space-around",padding:"5px 4px"}}>{Array.from({length:16},(_,i)=><b key={i} style={{width:21,height:21,borderRadius:"50%",background:`radial-gradient(circle at 30% 27%, #fff9df 0%, ${["#ffd34e","#ef514c","#44ca81","#68b6ff"][i%4]} 36%, ${["#b87500","#a31515","#127c3b","#1c61a8"][i%4]} 100%)`,color:["#ffd34e","#ef514c","#44ca81","#68b6ff"][i%4],boxShadow:"0 0 12px currentColor, 0 0 19px currentColor",animationDelay:i%4*.5+"s"}}/>)}</div>}
 {theme.snow&&Array.from({length:36},(_,i)=><i className="christmas-snowflake" aria-hidden="true" key={`snow-${i}`} style={{left:(i*37%100)+"%",color:"#fff",fontSize:8+i%5*3,animationDelay:-i*1.7+"s",animationDuration:10+i%7*2+"s",opacity:.5+i%4*.13}}>{i%3===0?"❄":"•"}</i>)}
 {theme.stars&&Array.from({length:16},(_,i)=><i aria-hidden="true" key={`star-${i}`} style={{left:(i*43%97)+"%",color:"#f8ce68",textShadow:"0 0 5px #a97930",fontSize:12+i%3*3,animationDelay:-i*1.4+"s",animationDuration:16+i%5*3+"s"}}>✦</i>)}
 {pathname==="/"&&<div className="christmas-greeting">✦ Jesus Nasceu! Feliz Natal! ✦</div>}
 </div>{open&&createPortal(<div role="dialog" aria-modal="true" aria-label="Nasceu o Rei" style={{position:"fixed",inset:0,zIndex:2147483647,background:"#000",display:"flex",alignItems:"center",justifyContent:"center"}}><video key={String(fallback)} src={fallback?"https://raw.githubusercontent.com/lemosapalavra/lemosapalavra/main/public/videos/tematicos/Nasceu%20o%20Rei.mp4":video} autoPlay controls playsInline onEnded={()=>setOpen(false)} onError={()=>{if(!fallback&&video===defaultVideo)setFallback(true);else setFailed(true);}} style={{width:"100%",height:"100%",objectFit:"contain"}}/><VideoSideActions videoId="tematico:nasceu-o-rei" title="Nasceu o Rei" src={fallback?"https://raw.githubusercontent.com/lemosapalavra/lemosapalavra/main/public/videos/tematicos/Nasceu%20o%20Rei.mp4":video} onClose={()=>setOpen(false)}/>{failed&&<p role="alert" style={{position:"absolute",color:"white",background:"black"}}>Não foi possível carregar o vídeo.</p>}</div>,document.body)}</>;
}