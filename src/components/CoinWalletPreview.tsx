import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type WalletState = { kind: "loading" | "guest" | "empty" | "error" } | { kind: "ready"; balance: number };
export default function CoinWalletPreview() {
  const [state, setState] = useState<WalletState>({kind:"loading"});
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true, generation = 0;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      const request = ++generation;
      setState({kind:"loading"});
      try {
        const {data,error} = await supabase.auth.getUser();
        if (!active || request !== generation) return;
        if (error || !data.user) {setState({kind:"guest"});return;}
        const result = await (supabase as any).from("coin_wallets").select("balance").eq("user_id",data.user.id).maybeSingle();
        if (!active || request !== generation) return;
        if (result.error) throw result.error;
        if (!result.data) {setState({kind:"empty"});return;}
        const balance = Number(result.data.balance);
        if (!Number.isSafeInteger(balance) || balance < 0) throw Error("Saldo inválido");
        setState({kind:"ready",balance});
      } catch {if(active && request === generation)setState({kind:"error"});}
    };
    const schedule = () => {++generation;setState({kind:"loading"});clearTimeout(timer);timer=setTimeout(()=>void load(),0);};
    const {data:sub} = supabase.auth.onAuthStateChange(event=>{if(event!=="TOKEN_REFRESHED")schedule();});
    window.addEventListener("focus",schedule);
    window.addEventListener("lemos:reward-experience",schedule);
    void load();
    return ()=>{active=false;++generation;clearTimeout(timer);sub.subscription.unsubscribe();window.removeEventListener("focus",schedule);window.removeEventListener("lemos:reward-experience",schedule);};
  },[refresh]);
  return <section className="mx-3 mt-4 rounded-xl border border-amber-300 bg-white/95 p-4 text-amber-950">
    <h3 className="font-bold">Carteira de moedinhas — em homologação</h3>
    <p className="text-xs mt-1">Consulta do saldo da conta no servidor. Não é somado ao saldo atual do aplicativo e ainda não pode ser utilizado no álbum.</p>
    <p role="status" className="mt-2 font-semibold">{state.kind==="ready"?state.balance.toLocaleString("pt-BR")+" moedinhas registradas":state.kind==="loading"?"Consultando carteira...":state.kind==="guest"?"Entre na sua conta para consultar.":state.kind==="empty"?"Nenhuma movimentação registrada ainda.":"Carteira indisponível. Tente novamente."}</p>
    <button type="button" disabled={state.kind==="loading"} onClick={()=>setRefresh(n=>n+1)} className="mt-2 rounded-lg border border-amber-400 px-3 py-2 text-sm font-bold">Atualizar carteira</button>
  </section>;
}
