import { toast } from "sonner";
import avatar_jesus from "@/assets/avatar-jesus.png";
import avatar_maria from "@/assets/avatar-maria.png";
import avatar_davi from "@/assets/avatar-davi.png";
import avatar_moises from "@/assets/avatar-moises.png";
import avatar_abraao from "@/assets/avatar-abraao.png";
import avatar_jose from "@/assets/avatar-jose.png";
import avatar_daniel from "@/assets/avatar-daniel.png";
import { useIconVisible } from "@/lib/iconVisibility";
import { useEffect, useRef, useState } from "react";
import { Volume2, X, Trophy } from "lucide-react";
import MeuMural from "@/components/MeuMural";
import { useCoins } from "@/hooks/useCoins";
import { useRewardExperience } from "@/hooks/useRewardExperience";
import { statusForPoints } from "@/data/tesourosDaPalavra";
const iconUsuario = "/usuario.png";
function profileStatus(user: Record<string, unknown> | null): string {
  if (String(user?.email || "").trim().toLowerCase() === "marcelloborbas@gmail.com") return "Administrador";
  return "Visitante";
}
function previousProfileStatus(user: Record<string, unknown> | null): string {
  const raw = String(user?.status ?? user?.perfil ?? user?.profile ?? user?.role ?? user?.tipo ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  if (raw === "vip") return "VIP";
  if (raw === "familia" || raw === "family") return "Família";
  if (raw === "amigos" || raw === "amigo" || raw === "friend") return "Amigos";
  return "Visitante";
}

/** Compatibilidade com avatares salvos por nome nos cadastros antigos. */
const avatarNames: Record<string, string> = {
  jesus: avatar_jesus, maria: avatar_maria, davi: avatar_davi,
  moises: avatar_moises, abraao: avatar_abraao, jose: avatar_jose,
  lia: "/lia-mascote.png", marta: avatar_maria, noe: avatar_moises,
  paulo: avatar_davi, daniel: avatar_daniel, matheus: avatar_daniel,
};
export function resolveAvatar(value?: string): string {
  const raw = (value || "").trim();
  if (!raw) return iconUsuario;
  const key = raw.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const legacy = raw.match(/\/avatars-login\/([a-z-]+)\.webp(?:\?.*)?$/i);
  return avatarNames[key] || (legacy ? avatarNames[legacy[1].toLowerCase()] : undefined) || raw;
}
import { Button } from "@/components/ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

/**
 * Avatar do usuário fixo no canto inferior direito, na mesma linha da LIA.
 * Mostra "Olá, nome" acima, o avatar e as moedinhas abaixo.
 * Ao tocar, abre a janela "Meu Mural".
 */
export default function UserCorner() {
  const { coins } = useCoins();
  const { points, loading, accountId } = useRewardExperience();
  const achievement = points !== null && Number.isFinite(points) ? statusForPoints(points) : null;
  const navigate = useNavigate();
  const pathname = useLocation().pathname;
  const onHome = pathname === "/";
  const [user, setUser] = useState<{ name?: string; avatar?: string; status?: string; perfil?: string; profile?: string; role?: string; tipo?: string } | null>(null);
  const [open, setOpen] = useState(false);
  const previousAchievement = useRef<{account:string;min:number}|null>(null);
  const [celebrate,setCelebrate]=useState(false);
  const celebrationTimer=useRef<number>();
  useEffect(()=>()=>window.clearTimeout(celebrationTimer.current),[]);
  useEffect(()=>{setCelebrate(false);window.clearTimeout(celebrationTimer.current);},[accountId]);
  useEffect(()=>{
    if(loading||!achievement)return;
    const account=accountId;
    if(!account)return;
    const prior=previousAchievement.current;
    previousAchievement.current={account,min:achievement.min};
    if(prior?.account!==account||achievement.min<=prior.min)return;
    toast.success(`Parabéns! Você conquistou a medalha ${achievement.name}!`,{description:"Continue descobrindo a Palavra de Deus com alegria."});
    setCelebrate(true);
    window.clearTimeout(celebrationTimer.current);
    celebrationTimer.current=window.setTimeout(()=>setCelebrate(false),1800);
  },[achievement,loading,accountId]);

  useEffect(() => {
    const sync = () => {
      try {
        const s = localStorage.getItem("lemos_user");
        const parsed = s ? JSON.parse(s) : null;
        const selected = parsed?.id ? localStorage.getItem(`lemos_avatar_${parsed.id}`) : null;
        setUser(parsed ? { ...parsed, avatar: selected || parsed.avatar } : null);
      } catch { setUser(null); }
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("pageshow", sync);
    window.addEventListener("lemos:coins", sync);
    window.addEventListener("lemos_admin_change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("lemos:coins", sync);
      window.removeEventListener("lemos_admin_change", sync);
    };
  }, [pathname]);


  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const toggle = () => setMenu(v => !v);
    window.addEventListener("lemos:user-menu", toggle);
    return () => window.removeEventListener("lemos:user-menu", toggle);
  }, []);
  useEffect(() => { setMenu(false); }, [pathname]);
  useEffect(() => {
    if (!menu) return;
    const close = (event: Event) => { event.preventDefault(); setMenu(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") close(event); };
    window.addEventListener("lemos:back", close, true);
    window.addEventListener("keydown", escape);
    return () => { window.removeEventListener("lemos:back", close, true); window.removeEventListener("keydown", escape); };
  }, [menu]);
  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) return;
    localStorage.removeItem("lemos_user");
    localStorage.removeItem("lemos_admin_mode");
    window.location.assign("/login");
  };
  return <>
    {menu && <div className="fixed inset-0 z-[10000] flex items-end justify-center bg-black/40 pb-[calc(65px+env(safe-area-inset-bottom,0px))]" onClick={() => setMenu(false)}>
      <section role="dialog" aria-label="Usuário" className="w-full max-w-sm rounded-t-2xl border-2 border-amber-400 bg-white p-4 text-amber-950 shadow-xl" onClick={e=>e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-3">
          <img src={resolveAvatar(user?.avatar)} alt="" className="h-12 w-12 rounded-full object-contain"/>
          <div className="flex-1"><strong>{user?.name || "Visitante"}</strong><p className="text-sm">🪙 {coins} moedas</p></div>
          <button aria-label="Fechar" onClick={()=>setMenu(false)}><X/></button>
        </div>
        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-3 rounded-lg bg-amber-100 p-3">
            <div className="min-w-0"><p className="font-bold">Status: {profileStatus(user)}</p>
              <p className="text-xs">{achievement ? achievement.title : loading ? "Consultando conquista…" : "Conquista não disponível"}</p>
            </div>
            {achievement && <div className="flex shrink-0 flex-col items-center gap-1" aria-label={`Conquista ${achievement.name}`}>
              <Trophy className={celebrate?"motion-safe:animate-bounce":undefined} size={34} strokeWidth={1.8} fill={achievement.color} color="#704214" style={{filter:`drop-shadow(0 0 4px ${achievement.color})`}} />
              <span className="text-xs font-bold" style={{color:"#704214"}}>{achievement.name}</span>
            </div>}
          </div>
          <Button variant="outline" onClick={()=>{setMenu(false);setOpen(true);}}>Mural</Button>
          <Button variant="outline" onClick={()=>{setMenu(false);navigate("/tesouros");}}>Premiações</Button>
          <Button variant="outline" onClick={()=>{setMenu(false);navigate("/tesouros?painel=downloads");}}>Downloads</Button>
          {user?.name ? <Button variant="destructive" onClick={()=>void logout()}>Sair</Button> : <Button onClick={()=>{setMenu(false);navigate("/login");}}>Entrar / Cadastrar</Button>}
        </div>
      </section>
    </div>}
    <MeuMural open={open} onClose={()=>setOpen(false)}/>
  </>;
}
