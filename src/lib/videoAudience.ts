import { supabase } from "@/integrations/supabase/client";
export async function recordVideoAudience(title:string, area:string, stage:"aberto"|"concluido") {
  try {
    const {data,error}=await supabase.auth.getUser();
    if(error || !data.user) return;
    const page="Evento: Vídeo "+stage+" | "+area+" | "+title.replace(/[|]/g," ").slice(0,160);
    await supabase.from("page_analytics").insert({page,user_id:data.user.id,user_email:null});
  } catch { /* analytics must not interrupt playback */ }
}
