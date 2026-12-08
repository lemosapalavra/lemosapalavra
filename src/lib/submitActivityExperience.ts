import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
export async function submitActivityExperience(activityId:string, answers:string[]) {
 try {
  const {data:auth,error:authError}=await supabase.auth.getSession();
  if(authError||!auth.session?.access_token){toast.info("Entre na sua conta para registrar XP.");return;}
  const {data,error}=await supabase.functions.invoke("award-activity-points",{body:{activityId,answers},headers:{Authorization:"Bearer "+auth.session.access_token}});
  if(error||typeof data?.awarded!=="boolean"){toast.info("XP não confirmado. Suas moedinhas foram preservadas. Você pode refazer a atividade.");return;}
  toast.success(data.awarded&&data.points===20?"+20 XP conquistados!":"Experiência já registrada.");
  window.dispatchEvent(new Event("lemos:reward-experience"));
 } catch {toast.info("XP não confirmado. Suas moedinhas foram preservadas.");}
}
