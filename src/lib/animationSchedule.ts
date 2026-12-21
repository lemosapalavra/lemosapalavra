import {annualStorageDates,isAnnualPeriod,monthDay} from "@/lib/annualEvents";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
export const animationIds = ["14bis", "train", "kart"] as const;
export type AnimationId = typeof animationIds[number];
export type AnimationSchedule = { enabled: boolean; start: string; end: string; invitation?: boolean; videoUrl?: string };
export type AnimationSchedules = Partial<Record<AnimationId, AnimationSchedule>>;
export const SCHEDULE_EVENT = "lemos_animation_schedule_change";
let schedules: AnimationSchedules = {};
let pending: Promise<void> | null = null;
export function loadAnimationSchedules(): AnimationSchedules { return schedules; }
export function refreshAnimationSchedules(): Promise<void> {
  if(pending)return pending;
  pending=(async()=>{
    try {
      const {data,error}=await (supabase as any).from("animation_events").select("id,enabled,invitation,starts,ends,video_url");
      if(error)throw error;
      const next: AnimationSchedules={};
      for(const row of data??[]) if(animationIds.includes(row.id)) next[row.id as AnimationId]={enabled:row.enabled,invitation:row.invitation,start:monthDay(row.starts),end:monthDay(row.ends),videoUrl:row.video_url??undefined};
      if(JSON.stringify(next)!==JSON.stringify(schedules)){schedules=next;window.dispatchEvent(new Event(SCHEDULE_EVENT));}
    }catch{/* Mantém a última configuração durante falhas temporárias. */}
  })().finally(()=>{pending=null;});
  return pending;
}
export async function saveAnimationSchedules(value: AnimationSchedules) {
  for(const id of animationIds){
    const cfg=value[id];if(!cfg)continue;
    if(cfg.enabled && (!monthDay(cfg.start)||!monthDay(cfg.end))) throw new Error("Informe dia e mês de início e fim.");
    const {data,error}=await (supabase as any).from("animation_events").update({enabled:cfg.enabled,invitation:!!cfg.invitation,...annualStorageDates(cfg.start,cfg.end),video_url:cfg.videoUrl||null}).eq("id",id).select("id").single();
    if(error||!data)throw error??new Error("Sem permissão para salvar");
  }
  await refreshAnimationSchedules();
}
export function animationScheduled(id: string, now = new Date()): boolean | undefined {
  if(!animationIds.includes(id as AnimationId))return undefined;
  const cfg=schedules[id as AnimationId];if(!cfg)return false;
  return cfg.enabled && isAnnualPeriod(cfg.start,cfg.end,now);
}
export function useActiveAnimationTheme(): AnimationId | null {
  const resolve=()=> (["kart","train","14bis"] as const).find(id=>animationScheduled(id)===true)??null;
  const [active,setActive]=useState(resolve);
  useEffect(()=>{
    const sync=()=>setActive(resolve());
    const refresh=()=>{void refreshAnimationSchedules();sync();};
    window.addEventListener(SCHEDULE_EVENT,sync);window.addEventListener("focus",refresh);
    refresh();const timer=window.setInterval(refresh,15000);
    return()=>{clearInterval(timer);window.removeEventListener(SCHEDULE_EVENT,sync);window.removeEventListener("focus",refresh);};
  },[]);
  return active;
}
