import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/** Leitura somente: pontos confirmados pelo servidor. */
export function useRewardExperience() {
  const [points, setPoints] = useState<number | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    let generation = 0;
    let timer: ReturnType<typeof setTimeout>;
    const refresh = async () => {
      const request = ++generation;
      if (!active) return;
      setLoading(true);
      try {
        const { data: auth } = await supabase.auth.getUser();
        if (!active || request !== generation) return;
        if (!auth.user) { setAccountId(null); setPoints(null); return; }
        const result = await (supabase as any).from("user_points")
          .select("total_points").eq("user_id", auth.user.id).maybeSingle();
        if (!active || request !== generation) return;
        const value = Number(result.data?.total_points ?? 0);
        setAccountId(auth.user.id);
        setPoints(result.error || !Number.isSafeInteger(value) || value < 0 ? null : value);
      } catch {
        if (active && request === generation) setPoints(null);
      } finally {
        if (active && request === generation) setLoading(false);
      }
    };
    const schedule = () => { clearTimeout(timer); timer = setTimeout(() => void refresh(), 0); };
    void refresh();
    const { data: subscription } = supabase.auth.onAuthStateChange((event) => {
      if (event === "TOKEN_REFRESHED") return;
      ++generation;
      setAccountId(null);
      setPoints(null);
      setLoading(true);
      schedule();
    });
    window.addEventListener("focus", schedule);
    window.addEventListener("lemos:reward-experience", schedule);
    return () => {
      active = false; ++generation; clearTimeout(timer);
      subscription.subscription.unsubscribe();
      window.removeEventListener("focus", schedule);
      window.removeEventListener("lemos:reward-experience", schedule);
    };
  }, []);
  return { points, loading, accountId };
}
