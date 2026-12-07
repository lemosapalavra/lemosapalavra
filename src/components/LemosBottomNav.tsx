import { NavLink, useLocation } from "react-router-dom";
import { useCoins } from "@/hooks/useCoins";
import { resolveAvatar } from "@/components/UserCorner";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { House, BookOpen, Heart, HandHeart, Settings, UserRound } from "lucide-react";

const items = [
  { label: "Início", path: "/", Icon: House },
  { label: "Bíblia", path: "/biblia", Icon: BookOpen },
  { label: "Devocionais", path: "/devocionais", Icon: Heart },
  { label: "Orar", path: "/pedidos-oracao", Icon: HandHeart },
  { label: "Adm", path: "/config", Icon: Settings },
];

export default function LemosBottomNav() {
  const { pathname } = useLocation();
  const { coins } = useCoins();
  const [avatar, setAvatar] = useState<string | null>(null);
  useEffect(() => {
    const sync = () => { try { const u = JSON.parse(localStorage.getItem("lemos_user") || "null"); setAvatar(u ? resolveAvatar((u.id && localStorage.getItem(`lemos_avatar_${u.id}`)) || u.avatar) : null); } catch { setAvatar(null); } };
    sync();
    const events = ["storage","focus","pageshow","lemos:coins","lemos_admin_change"];
    events.forEach(e=>window.addEventListener(e,sync));
    return ()=>events.forEach(e=>window.removeEventListener(e,sync));
  }, [pathname]);
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    let active = true;
    let authChanged = false;
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      authChanged = true;
      if (active) setIsAdmin(!!session?.user?.id && session.user.email?.trim().toLowerCase() === "marcelloborbas@gmail.com");
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (active && !authChanged) setIsAdmin(!error && !!data.session?.user?.id && data.session.user.email?.trim().toLowerCase() === "marcelloborbas@gmail.com");
    }).catch(() => { if (active && !authChanged) setIsAdmin(false); });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);
  if (pathname === "/login" || pathname === "/login-sms") return null;

  return createPortal(
    <nav data-lemos-bottom-nav="" aria-label="Menu principal Lemos a Palavra" className="fixed inset-x-0 bottom-0 z-[9999] border-t-[3px] border-amber-400 bg-gradient-to-br from-[#a9652c] via-[#794015] to-[#49250c] shadow-[0_-4px_16px_rgba(0,0,0,.5)]" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
      <div className="mx-auto flex h-[65px] max-w-[640px] items-stretch justify-around">
        {items.filter(item => isAdmin || item.path !== "/config").map(({ label, path, Icon }) => (
          <NavLink key={path} to={path} end={path === "/"} aria-label={label}
            className={({ isActive }) => `group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 transition-all duration-200 active:scale-95 ${isActive ? "text-[#ffdc71]" : "text-[#f7edce] hover:text-[#ffe5a1]"}`}>
            {({ isActive }) => (
              <>
                <span className={`flex h-9 w-10 items-center justify-center rounded-xl transition-all duration-200 ${isActive ? "bg-amber-200/20 shadow-[0_0_14px_rgba(255,205,71,.55)]" : "group-hover:bg-white/10"}`}>
                  <Icon size={25} strokeWidth={isActive ? 2.6 : 2.1} className={isActive ? "drop-shadow-[0_0_6px_rgba(255,217,89,.8)]" : ""} />
                </span>
                <span className={`text-[10px] font-bold leading-none sm:text-xs ${isActive ? "text-[#ffdf80]" : ""}`}>{label}</span>
                {isActive && <span className="absolute top-0 h-[3px] w-11 rounded-b-full bg-[#ffda68] shadow-[0_0_9px_#ffce43]" />}
              </>
            )}
          </NavLink>
        ))}
        {(
          <button type="button" onClick={() => window.dispatchEvent(new Event("lemos:user-menu"))} aria-label={`Usuário, ${coins} moedas`} title={`Usuário · ${coins} moedas`}
            className="group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 text-[#f7edce] transition-all duration-200 hover:text-[#ffe5a1] active:scale-95">
            <span className="absolute -top-3 right-0 z-10 inline-flex items-center gap-0.5 rounded-full border border-amber-400 bg-[#63380e] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#ffdf80] shadow-sm tabular-nums"><span aria-hidden="true" className="text-[12px] leading-none">🪙</span>{coins}</span>
            <span className="flex h-9 w-10 items-center justify-center rounded-xl group-hover:bg-white/10">{avatar ? <img src={avatar} alt="" className="h-9 w-9 rounded-full border-2 border-amber-300 object-cover" onError={()=>setAvatar(null)}/> : <UserRound size={25} strokeWidth={2.1} />}</span>
            <span className="text-[10px] font-bold leading-none sm:text-xs">Usuário</span>
          </button>
        )}
      </div>
    </nav>,
    document.body
  );
}
