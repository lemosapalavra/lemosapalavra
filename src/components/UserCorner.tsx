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
import { Volume2, X, Trophy, BookHeart, Gift, Download, LogOut, LogIn, ChevronRight } from "lucide-react";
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
      <section role="dialog" aria-label="Usuário" className="w-full max-w-sm max-h-[calc(100dvh-85px-env(safe-area-inset-bottom,0px))] overflow-y-auto rounded-t-[28px] border-2 border-amber-400 bg-gradient-to-b from-amber-50 via-white to-amber-50 p-4 text-amber-950 shadow-xl" onClick={e=>e.stopPropagation()}>
        <div className="relative mb-3 rounded-2xl border border-amber-300 bg-gradient-to-br from-amber-100 to-yellow-50 p-3 pr-10">
          <button type="button" className="absolute right-2 top-2 rounded-full bg-white/80 p-1.5 focus-visible:ring-2 focus-visible:ring-amber-600" aria-label="Fechar" onClick={()=>setMenu(false)}><X size={20}/></button>
          <div className="flex items-center gap-3">
            <img src={resolveAvatar(user?.avatar)} alt="" className="h-14 w-14 shrink-0 rounded-full border-2 border-amber-400 bg-white object-contain shadow-sm"/>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <strong className="min-w-0 break-words text-lg leading-tight">{user?.name || "Visitante"}</strong>
                {achievement && <div className="flex shrink-0 flex-col items-center" aria-label={`Conquista ${achievement.name}`}>
                  <Trophy className={celebrate?"motion-safe:animate-bounce":undefined} size={32} strokeWidth={1.8} fill={achievement.color} color="#704214" style={{filter:`drop-shadow(0 0 4px ${achievement.color})`}}/>
                  <span className="text-[10px] font-bold">{achievement.name}</span>
                </div>}
              </div>
              <p className="mt-1 text-sm font-semibold">🪙 {coins} moedas</p>
            </div>
          </div>
          <div className="mt-3 border-t border-amber-300/70 pt-2">
            <p className="text-sm font-bold">Status: {profileStatus(user)}</p>
            <p className="text-xs">{achievement ? achievement.title : loading ? "Consultando conquista…" : "Conquista não disponível"}</p>
          </div>
        </div>
        <div className="grid gap-2">
          {[
            {label:"Mural",description:"Meu cantinho especial",Icon:BookHeart,color:"bg-sky-100 text-sky-800",action:()=>{setMenu(false);setOpen(true);}},
            {label:"Premiações",description:"Minhas conquistas e tesouros",Icon:Gift,color:"bg-amber-100 text-amber-800",action:()=>{setMenu(false);navigate("/tesouros");}},
            {label:"Downloads",description:"Materiais para aprender",Icon:Download,color:"bg-emerald-100 text-emerald-800",action:()=>{setMenu(false);navigate("/tesouros?painel=downloads");}},
            {label:user?.name?"Sair":"Entrar / Cadastrar",description:user?.name?"Até a próxima aventura!":"Venha aprender conosco",Icon:user?.name?LogOut:LogIn,color:user?.name?"bg-rose-100 text-rose-800":"bg-violet-100 text-violet-800",action:()=>{if(user?.name)void logout();else{setMenu(false);navigate("/login");}}}
          ].map(({label,description,Icon,color,action})=><button key={label} type="button" onClick={action} className="flex w-full items-center gap-3 rounded-xl border border-amber-200 bg-white px-3 py-2 text-left shadow-sm transition-colors hover:bg-amber-50 focus-visible:ring-2 focus-visible:ring-amber-500">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}><Icon size={23} aria-hidden="true"/></span>
            <span className="min-w-0 flex-1"><strong className="block text-sm">{label}</strong><span className="block text-xs text-amber-900/80">{description}</span></span>
            <ChevronRight size={18} className="shrink-0 text-amber-600" aria-hidden="true"/>
          </button>)}
        </div>
      </section>
    </div>}
    <MeuMural open={open} onClose={()=>setOpen(false)}/>
  </>;
}
