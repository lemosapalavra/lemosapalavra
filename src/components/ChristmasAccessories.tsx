import {useEffect,useState} from "react";
import {supabase} from "@/integrations/supabase/client";
export function useChristmasLia(){
 const [active,setActive]=useState(false);
 useEffect(()=>{let alive=true;let generation=0;const refresh=async()=>{const g=++generation;try{const {data,error}=await (supabase as any).from("seasonal_theme").select("enabled,starts,ends,lia_christmas").eq("id",1).single();const day=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo"}).format(new Date());if(alive&&g===generation)setActive(!error&&!!data?.enabled&&!!data?.lia_christmas&&day>=data.starts&&day<=data.ends);}catch{if(alive&&g===generation)setActive(false);}};void refresh();const timer=setInterval(refresh,60000);window.addEventListener("lemos:seasonal",refresh);return()=>{alive=false;clearInterval(timer);window.removeEventListener("lemos:seasonal",refresh);};},[]);
 return active;
}
export function ChristmasAccessories(){return <span aria-hidden="true" style={{position:"absolute",inset:0,pointerEvents:"none",display:"block"}}><svg aria-hidden="true" viewBox="0 0 100 100" className="absolute pointer-events-none overflow-visible" style={{position:"absolute",inset:0,width:"100%",height:"100%",maxWidth:"none",maxHeight:"none",minWidth:"100%",minHeight:"100%",flexShrink:0,filter:"drop-shadow(0 0 2px #eab308)"}}>
 <g transform="translate(0 7)"><path d="M30 19 Q34 -2 53 -4 Q67 -6 76 13 L66 16 Q60 8 57 12 L64 22 Z" fill="#c51c29" stroke="#8c1321" strokeWidth="1"/>
 <path d="M29 18 Q46 13 65 20 L64 26 Q46 20 29 25 Z" fill="#fff8e8" stroke="#e7d6c4" strokeWidth="1"/>
 <circle cx="76" cy="14" r="5" fill="#fff8e8" stroke="#e7d6c4"/>
 </g><path d="M48 49 Q55 52 63 49 L64 54 Q56 58 48 54 Z M59 54 L66 66 L61 68 L55 56" fill="#c51c29" stroke="#8c1321" strokeWidth=".7"/>
 </svg></span>}
