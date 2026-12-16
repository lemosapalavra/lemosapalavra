import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { useCoins } from "@/hooks/useCoins";
import { resolveAvatar } from "@/components/UserCorner";
import MascoteLia from "@/components/MascoteLia";
import { House, BookOpen, LogOut } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { clearLocalSession } from "@/lib/sessionReset";

const items = [
  { label: "Início", path: "/", Icon: House },
  { label: "Histórias", path: "/historias-biblicas", Icon: BookOpen },
];

export default function LemosBottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { coins } = useCoins();
  const [avatar, setAvatar] = useState<string>();
  const [initial,setInitial]=useState('?');
  const [firstName,setFirstName]=useState('Usuário');
  useEffect(() => { const sync = () => { try { const u = JSON.parse(localStorage.getItem("lemos_user") || "null"); setFirstName(u?.id ? (String(u.name || '').trim().split(/\s+/)[0] || 'Usuário') : 'Usuário'); setInitial(u?.id ? (Array.from(String(u.name || u.email || '').trim())[0] || '?').toLocaleUpperCase('pt-BR') : '?'); setAvatar(u?.id && u?.avatar ? resolveAvatar(u.avatar) : undefined); } catch { setAvatar(undefined); setFirstName('Usuário'); setInitial('?'); } }; sync(); window.addEventListener("lemos_admin_change",sync); window.addEventListener("storage",sync); window.addEventListener("focus",sync); window.addEventListener("lemos:coins",sync); return () => { window.removeEventListener("lemos_admin_change",sync); window.removeEventListener("storage",sync); window.removeEventListener("focus",sync); window.removeEventListener("lemos:coins",sync); }; }, [pathname]);
  if (pathname === "/login" || pathname === "/login-sms") return null;

  return createPortal(
    <nav data-lemos-bottom-nav="" aria-label="Menu principal Lemos a Palavra" className="fixed inset-x-0 bottom-0 z-[9999] border-t-[3px] border-amber-400 bg-gradient-to-br from-[#a9652c] via-[#794015] to-[#49250c] shadow-[0_-4px_16px_rgba(0,0,0,.5)]" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
      <div className="mx-auto flex h-[65px] max-w-[640px] items-stretch justify-around">
        <MascoteLia docked />
        {items.map(({ label, path, Icon }) => (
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
        <button type="button" aria-label="Sair" onClick={async()=>{if(!window.confirm("Deseja sair?"))return;try{await supabase.auth.signOut();}finally{clearLocalSession();window.dispatchEvent(new Event("lemos_admin_change"));navigate("/login",{replace:true});}}} className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[#f7edce]"><LogOut size={25}/><span className="text-[10px] font-bold">Sair</span></button>
        <button type="button" aria-label="Usuário" onClick={() => window.dispatchEvent(new Event("lemos:user-menu"))} className="relative flex min-w-0 flex-1 flex-col items-center justify-center">{avatar ? <img src={avatar} onError={()=>setAvatar(undefined)} alt="Usuário" className="h-10 w-10 rounded-full border-2 border-amber-400 bg-white object-cover" /> : <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-100 text-2xl font-black text-amber-900">{initial}</span>}<span className="absolute top-0 right-1 whitespace-nowrap text-[12px] font-bold leading-4 text-yellow-200 drop-shadow-md" aria-label={`${coins} moedas`}>🪙 {coins}</span><span className="max-w-full truncate px-1 text-[10px] font-bold text-[#f7edce]">{firstName}</span></button>
      </div>
    </nav>,
    document.body
  );
}
