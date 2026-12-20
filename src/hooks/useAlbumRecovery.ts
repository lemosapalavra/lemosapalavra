import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { allStickers } from "@/data/stickers";

export type Owned = Record<number, number>;
export type Recovery = { userId: string; complete: boolean; reserved: number };
const KEY = "lemos_stickers_v3";
const storageKey = (r: Recovery | null) => r ? KEY + ":" + r.userId : KEY;

export function readOwned(r: Recovery | null): Owned {
  let result: Owned = {};
  try { result = JSON.parse(localStorage.getItem(storageKey(r)) || "{}") || {}; } catch { /* preserve recovery */ }
  if (r?.complete) for (const s of allStickers) result[s.id] = Math.max(1, Number(result[s.id]) || 0);
  return result;
}
export function writeOwned(r: Recovery | null, owned: Owned) {
  localStorage.setItem(storageKey(r), JSON.stringify(owned));
  window.dispatchEvent(new Event("lemos:album"));
}
export function useAlbumRecovery() {
  const [state, setState] = useState<{ ready: boolean; recovery: Recovery | null; error: boolean }>({ ready: false, recovery: null, error: false });
  useEffect(() => {
    let alive = true;
    let generation = 0;
    let currentId: string | undefined;
    const load = async (id?: string) => {
      const run = ++generation;
      if (!alive) return;
      currentId = id;
      setState({ ready: false, recovery: null, error: false });
      if (!id) { setState({ ready: true, recovery: null, error: false }); return; }
      try {
        const { data, error } = await (supabase as unknown as SupabaseClient)
          .from("album_recoveries").select("volume1_complete,volume2_reserved").eq("user_id", id).maybeSingle();
        if (!alive || generation !== run) return;
        if (error) throw error;
        setState({ ready: true, error: false, recovery: data ? { userId: id, complete: data.volume1_complete === true, reserved: Number(data.volume2_reserved) || 0 } : null });
      } catch {
        if (alive && generation === run) setState({ ready: false, recovery: null, error: true });
      }
    };
    let authSeen = false;
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const id = session?.user.id;
      if (authSeen && currentId === id) return;
      authSeen = true;
      currentId = id;
      generation++;
      if (alive) setState({ ready: false, recovery: null, error: false });
      // Defer queries outside the auth callback.
      window.setTimeout(() => { if (alive && currentId === id) void load(id); }, 0);
    });
    void supabase.auth.getSession().then(({data}) => { if (!authSeen && alive) void load(data.session?.user.id); }).catch(() => { if (alive && !authSeen) setState({ ready: false, recovery: null, error: true }); });
    return () => { alive = false; generation++; sub.subscription.unsubscribe(); };
  }, []);
  return state;
}
