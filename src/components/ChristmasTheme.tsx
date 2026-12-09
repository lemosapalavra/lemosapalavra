import {useEffect,useState} from "react";
import {useLocation} from "react-router-dom";
import {supabase} from "@/integrations/supabase/client";
export type Theme = {enabled:boolean;starts:string;ends:string;stars:boolean;lights:boolean;snow:boolean;invitation:boolean};
export const readTheme = async () => {
 const {data,error}=await (supabase as any).from("seasonal_theme").select("enabled,starts,ends,stars,lights,snow,invitation").eq("id",1).single();
 if(error) throw error; return data as Theme;
};
export default function ChristmasTheme(){
 const [theme,setTheme]=useState<Theme|null>(null);
 const [day,setDay]=useState("");
 const {pathname}=useLocation();
 useEffect(()=>{let alive=true;const refresh=async()=>{setDay(new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo"}).format(new Date()));try{const t=await readTheme();if(alive)setTheme(t);}catch{if(alive)setTheme(null);}};void refresh();const timer=setInterval(refresh,60000);window.addEventListener("lemos:seasonal",refresh);return()=>{alive=false;clearInterval(timer);window.removeEventListener("lemos:seasonal",refresh);};},[]);
 if(!theme?.enabled||day<theme.starts||day>theme.ends||["/config","/lemosplay","/louvores","/musicas"].includes(pathname))return null;
 return <div aria-hidden="true" className="lemos-christmas" style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:90,overflow:"hidden"}}>
 <style>{`@keyframes christmasFall{from{transform:translateY(-30px) rotate(0deg)}to{transform:translateY(105dvh) rotate(140deg)}} @keyframes christmasGlow{50%{opacity:.35}} .lemos-christmas i{position:absolute;top:-24px;font-style:normal;animation:christmasFall 18s linear infinite;opacity:.55} .lemos-christmas b{animation:christmasGlow 3s ease-in-out infinite} @media(prefers-reduced-motion:reduce){.lemos-christmas i{display:none}.lemos-christmas b{animation:none}} .lemos-tab-hidden .lemos-christmas *{animation-play-state:paused!important} :fullscreen .lemos-christmas{display:none}`}</style>
 {pathname==="/"&&<div className="christmas-sleigh"><style>{`@keyframes sleighRight{0%{transform:translateX(-100%) translateY(0)}20%{transform:translateX(10vw) translateY(-8px)}40%,100%{transform:translateX(100vw) translateY(0)}} @keyframes sleighLeft{0%,50%{transform:translateX(100vw)}70%{transform:translateX(30vw) translateY(8px)}90%,100%{transform:translateX(-100%)}} .christmas-sleigh img{position:absolute;top:clamp(90px,15dvh,150px);left:0;width:min(76vw,480px);height:auto;animation-duration:36s;animation-timing-function:linear;animation-iteration-count:infinite;will-change:transform} @media(prefers-reduced-motion:reduce){.christmas-sleigh{display:none}}`}</style><img src="/images/noel-direita.webp" alt="" style={{animationName:"sleighRight"}} onError={e=>{e.currentTarget.style.display="none"}}/><img src="/images/noel-esquerda.webp" alt="" style={{animationName:"sleighLeft"}} onError={e=>{e.currentTarget.style.display="none"}}/></div>}
 {pathname==="/"&&theme.invitation&&<img src="/images/Aviso-Tren%C3%B3.webp" alt="Clique no Trenó e Veja" style={{position:"absolute",top:8,left:"50%",transform:"translateX(-50%)",width:"min(92vw,680px)",height:"auto"}}/>}
 {theme.lights&&<div style={{display:"flex",justifyContent:"space-around",padding:"3px 8px"}}>{Array.from({length:16},(_,i)=><b key={i} style={{width:7,height:7,borderRadius:"50%",background:["#f8ce68","#d64a43","#39a66c"][i%3],boxShadow:"0 0 8px currentColor",animationDelay:i%4*.5+"s"}}/>)}</div>}
 {Array.from({length:16},(_,i)=>{const snow=i%3===0;if(snow?!theme.snow:!theme.stars)return null;return <i key={i} style={{left:(i*37%97)+"%",color:snow?"#fff":"#e5b438",textShadow:"0 0 5px #a97930",fontSize:12+i%3*3,animationDelay:-i*1.4+"s",animationDuration:16+i%5*3+"s"}}>{snow?"❄":"✦"}</i>})}
 {pathname==="/"&&<div style={{position:"absolute",bottom:78,left:0,right:0,textAlign:"center",fontWeight:700,color:"#8a5618",textShadow:"0 1px 3px white"}}>✦ Jesus nasceu! Feliz Natal! ✦</div>}
 </div>;
}