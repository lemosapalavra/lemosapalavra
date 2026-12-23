import LiaNarrationText from "@/components/LiaNarrationText";
import { Bell } from "lucide-react";
import ChristmasTheme from "@/components/ChristmasTheme";
import { lazy, Suspense, useEffect, useState, useRef } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation, useNavigate, useNavigationType, Navigate, Outlet } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
// import MysticBackground from "@/components/MysticBackground"; // disabled for performance
import ShareButton from "@/components/ShareButton";
import MascoteLia from "@/components/MascoteLia";
import UserCorner from "@/components/UserCorner";
import LemosBottomNav from "@/components/LemosBottomNav";
const Index = lazy(() => import("./pages/Index.tsx"));
import { useAnalyticsTracker } from "@/hooks/useAnalyticsTracker";
import { supabase } from "@/integrations/supabase/client";
import { startAutoUpdate } from "@/lib/autoUpdate";
import { startAutoTitles } from "@/lib/autoTitles";

const Login = lazy(() => import("./pages/Login.tsx"));
const AuthCallback = lazy(() => import("./pages/AuthCallback.tsx"));
const SmsLogin = lazy(() => import("./pages/SmsLogin.tsx"));
const Biblia = lazy(() => import("./pages/Biblia.tsx"));
const Louvores = lazy(() => import("./pages/Louvores.tsx"));
const HistoriasDoDia = lazy(() => import("./pages/HistoriasDoDia.tsx"));
const Devocionais = lazy(() => import("./pages/Devocionais.tsx"));
const Jogos = lazy(() => import("./pages/Jogos.tsx"));
const PedidosOracao = lazy(() => import("./pages/PedidosOracao.tsx"));
const Atividades = lazy(() => import("./pages/Atividades.tsx"));
const Album = lazy(() => import("./pages/Album.tsx"));
const TesourosDaPalavra = lazy(() => import("./pages/TesourosDaPalavra.tsx"));
const LemosPlay = lazy(() => import("./pages/LemosPlay.tsx"));
const Configuracao = lazy(() => import("./pages/Configuracao.tsx"));
const Estatisticas = lazy(() => import("./pages/Estatisticas.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const HistoriasBiblicas = lazy(() => import("./pages/HistoriasBiblicas.tsx"));
const AdminWhatsapp = lazy(() => import("./pages/AdminWhatsapp.tsx"));
const StoryGalleryPage = lazy(() => import("./components/StoryArtGallery").then(m=>({default:m.StoryGalleryPage})));
const Familia = lazy(() => import("./pages/Familia.tsx"));


const queryClient = new QueryClient();

const AnalyticsTracker = () => {
  useAnalyticsTracker();
  return null;
};

const BASE_URL = "https://lemosapalavra.live";
const ROUTE_META: Record<string, { title: string; description: string }> = {
  "/": { title: "Lemos a Palavra — Histórias Bíblicas para Crianças", description: "Histórias bíblicas em cartoon, louvores, devocionais e atividades para crianças." },
  "/login-sms": { title: "Login por SMS — Lemos a Palavra", description: "Acesso com código de verificação por celular." },
  "/login": { title: "Entrar — Lemos a Palavra", description: "Acesse sua conta para acompanhar seu progresso e figurinhas." },
  "/biblia": { title: "Bíblia — Lemos a Palavra", description: "Leia a Bíblia (Almeida) com resumos temáticos e dicionário bíblico." },
  "/louvores": { title: "Louvores — Lemos a Palavra", description: "Vídeos de louvor infantil para toda a família." },
  "/historias-do-dia": { title: "Histórias Bíblicas Infantis — Lemos a Palavra", description: "Duas histórias bíblicas novas por dia para crianças." },
  "/devocionais": { title: "Devocionais — Lemos a Palavra", description: "Devocionais diários ilustrados com desenho para colorir." },
  "/jogos": { title: "Jogos Bíblicos — Lemos a Palavra", description: "Jogos bíblicos interativos e atividades para a família." },
  "/pedidos-oracao": { title: "Pedidos de Oração — Lemos a Palavra", description: "Envie e acompanhe pedidos de oração com carinho." },
  "/atividades": { title: "Atividades — Lemos a Palavra", description: "Jogos interativos: colorir, caça-palavras, memória e quebra-cabeça." },
  "/tesouros": { title: "Tesouros da Palavra — Premiações", description: "Conquiste status e desbloqueie materiais bíblicos educativos." },
  "/album": { title: "Álbum de Figurinhas — Lemos a Palavra", description: "Colecione figurinhas bíblicas com raridades e molduras especiais." },
  "/lemosplay": { title: "Lemos Play — Vídeos Bíblicos", description: "Vídeos animados de histórias bíblicas: Gênesis, Jesus, Séries, Músicas e Louvores." },
  "/historias-biblicas": { title: "Histórias Bíblicas — Lemos a Palavra", description: "Histórias bíblicas ilustradas para crianças." },
  "/familia": { title: "Para toda a família — Lemos a Palavra", description: "Momentos de fé, oração e aprendizado bíblico para pais, crianças, avós e responsáveis." },
  "/config": { title: "Configurações — Lemos a Palavra", description: "Configurações do site." },
  "/estatisticas": { title: "Estatísticas — Lemos a Palavra", description: "Painel de estatísticas de uso." },
};

const RouteMetaSync = () => {
  const location = useLocation();
  useEffect(() => {
    const institutional = location.pathname === "/" || location.pathname === "/login" || location.pathname === "/login-sms";
    const meta = institutional ? {title: "Lemos a Palavra", description: "Onde a Palavra ganha vida! Histórias bíblicas, louvores e atividades para crianças."} : ROUTE_META[location.pathname] || ROUTE_META["/"];
    const publicPath = institutional ? "/" : location.pathname;
    document.title = meta.title;
    const setMeta = (selector: string, attr: string, key: string, value: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", value);
    };
    setMeta('meta[name="description"]', "name", "description", meta.description);
    setMeta('meta[property="og:title"]', "property", "og:title", meta.title);
    setMeta('meta[property="og:description"]', "property", "og:description", meta.description);
    setMeta('meta[property="og:url"]', "property", "og:url", `${BASE_URL}${publicPath}`);
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", meta.title);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", meta.description);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `${BASE_URL}${publicPath}`);
  }, [location.pathname]);
  return null;
};

const AuthBootstrap = () => {
  // Keeps the legacy `lemos_user` localStorage profile in sync with the
  // current Supabase session — so the user stays "logged in" across
  // devices and reloads instead of having to re-register every time.
  useEffect(() => {
    let cancelled = false;
    // Não revogue uma sessão recém-autenticada ao abrir um navegador ou domínio novo.
    // A rotina de reinício global de agosto de 2026 não se aplica ao login atual.
    let generation = 0;
    let pending: ReturnType<typeof setTimeout> | undefined;
    const hydrate = async (version: number, userId: string, email: string | null, metadata: Record<string, any> = {}) => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("name, age_range, phone, role, avatar, email, created_at")
        .eq("id", userId)
        .maybeSingle();
      if (cancelled || version !== generation) return;
      let existing: Record<string, any> = {};
      try {
        const raw = localStorage.getItem("lemos_user");
        if (raw) existing = JSON.parse(raw) || {};
      } catch { existing = {}; }
      const sameAccount = existing.id === userId;
      const prior = sameAccount ? existing : {};
      const avatarOverride = localStorage.getItem(`lemos_avatar_${userId}`);
      const u = {
        ...prior,
        id: userId,
        name: metadata.full_name || metadata.name || profile?.name || prior.name || (email ? email.split("@")[0] : ""),
        ageRange: profile?.age_range || prior.ageRange || "",
        phone: profile?.phone || prior.phone || "",
        role: profile?.role || prior.role || "",
        avatar: metadata.picture || metadata.avatar_url || metadata.avatar || avatarOverride || profile?.avatar || prior.avatar || "",
        email: profile?.email || email || prior.email || "",
        createdAt: profile?.created_at || prior.createdAt || new Date().toISOString(),
      };
      localStorage.setItem("lemos_user", JSON.stringify(u));
      window.dispatchEvent(new Event("lemos_admin_change"));
    };
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED") return;
      const version = ++generation;
      clearTimeout(pending);
      if (event === "SIGNED_OUT") {
        localStorage.removeItem("lemos_user");
        localStorage.removeItem("lemos_admin_mode");
        window.dispatchEvent(new Event("lemos_admin_change"));
        return;
      }
      const user = session?.user;
      if (user) pending = setTimeout(() => {
        void hydrate(version, user.id, user.email ?? null, user.user_metadata || {}).catch(() => {});
      }, 0);
    });
    return () => { cancelled = true; clearTimeout(pending); sub.subscription.unsubscribe(); };
  }, []);
  return null;
};

const PageFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="w-12 h-12 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin" />
  </div>
);

/** Libera o conteúdo somente depois que nome e celular forem autenticados. */
const RequireEntry = () => {
  const location = useLocation();
  const [state, setState] = useState<"checking" | "ok" | "denied">("checking");

  useEffect(() => {
    let cancelled = false;
    let authEventReceived = false;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventReceived = true;
      if (!cancelled) setState(session?.user ? "ok" : "denied");
    });
    // Não permita que a resposta atrasada de getSession sobrescreva um evento de login.
    void supabase.auth.getSession().then(({ data }) => {
      if (!cancelled && !authEventReceived) setState(data.session?.user ? "ok" : "denied");
    }).catch(() => {
      if (!cancelled && !authEventReceived) setState("denied");
    });
    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, []);

  if (state === "checking") return <PageFallback />;
  if (state === "denied") return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
};

/** Rotas de administração: só o dono (aparelho autorizado ou papel admin) vê. */
const AdminOnly = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<"checking" | "ok" | "denied">("checking");
  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      const { data: sess } = await supabase.auth.getSession();
      const uid = sess.session?.user?.id;
      if (!uid || sess.session?.user?.email?.trim().toLowerCase() !== "marcelloborbas@gmail.com") { if (!cancelled) setState("denied"); return; }
      if (!cancelled) setState("ok");
    };
    check();
    return () => { cancelled = true; };
  }, []);
  if (state === "checking") return <PageFallback />;
  if (state === "denied") return <Navigate to="/" replace />;
  return <>{children}</>;
};


/** Rodapé global — escondido no Álbum para não conflitar com as figurinhas. */
const GlobalFooter = () => {
  const location = useLocation();
  const hidden = true || location.pathname.startsWith("/album") || location.pathname === "/" || location.pathname === "/familia" || location.pathname === "/login" || location.pathname === "/login-sms" || location.pathname === "/jogos" || location.pathname === "/atividades" || location.pathname === "/louvores" || location.pathname === "/musicas" || location.pathname === "/lemosplay" || location.pathname === "/veja" || location.pathname === "/ouca";
  useEffect(() => {
    document.body.classList.toggle("no-global-footer", hidden);
    return () => document.body.classList.remove("no-global-footer");
  }, [hidden]);
  if (hidden) return null;
  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 w-full px-4 py-2 bg-white/85 backdrop-blur-sm border-t border-amber-200/70 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]">
      <div className="mx-auto flex max-w-3xl items-center justify-center gap-3 text-center">
        <p className="font-body text-[11px] sm:text-xs leading-snug text-amber-900/80">
          ✝️ Projeto cristão, sem interesses financeiros ou político. Dedicado somente ao Evangelho de Jesus Cristo a todas gerações. Faça parte, compartilhe!
        </p>
        <ShareButton variant="inline" className="shrink-0 w-9 h-9 shadow-md" />
      </div>
    </footer>
  );
};

const AutoUpdater = () => {
  useEffect(() => startAutoUpdate(), []);
  useEffect(() => startAutoTitles(), []);
  return null;
};

/** Seta de retorno única, sempre logo abaixo do botão Início do menu superior. */
const GlobalBackArrow = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const [trail, setTrail] = useState<{key:string; url:string}[]>(() => {
    try { const saved = JSON.parse(sessionStorage.getItem("lemos:route-trail") || "[]"); return Array.isArray(saved) ? saved : []; } catch { return []; }
  });
  useEffect(() => {
    const url = location.pathname + location.search + location.hash;
    setTrail(previous => {
      const entry = { key: location.key, url };
      const index = previous.findIndex(item => item.key === entry.key && item.url === url);
      let next = index >= 0 ? previous.slice(0, index + 1) : [...previous, entry];
      if (navigationType === "REPLACE" && index < 0 && previous.length && previous[previous.length - 1].url === url) next = [...previous.slice(0,-1), entry];
      next = next.slice(-100);
      try { sessionStorage.setItem("lemos:route-trail", JSON.stringify(next)); } catch {}
      return next;
    });
  }, [location.key, location.pathname, location.search, location.hash, navigationType]);
  if (location.pathname === "/" || location.pathname === "/login" || location.pathname === "/login-sms") return null;
  return (
    <button
      type="button"
      onClick={() => {
        const backEvent = new CustomEvent("lemos:back", { cancelable: true });
        window.dispatchEvent(backEvent);
        if (backEvent.defaultPrevented) return;
        const current = location.pathname + location.search + location.hash;
        const previous = trail.slice(0, -1).reverse().find(item => item.url !== current && !/^\/(login(?:-sms)?|auth\/callback)(?:[/?#]|$)/.test(item.url));
        if (previous) {
          if (window.history.state?.idx > 0 && trail[trail.length - 2]?.key === previous.key && navigationType !== "REPLACE") navigate(-1);
          else {
            const remaining = trail.slice(0, trail.lastIndexOf(previous) + 1);
            setTrail(remaining);
            try { sessionStorage.setItem("lemos:route-trail", JSON.stringify(remaining)); } catch {}
            navigate(previous.url, { replace: true });
          }
        } else if (window.history.state?.idx > 0) navigate(-1);
      }}
      aria-label="Voltar à página anterior"
      title="Voltar à página anterior"
      className="fixed left-2 sm:left-4 top-[39px] min-[390px]:top-[43px] sm:top-[48px] z-[100] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-400 bg-white/95 text-amber-900 shadow-lg transition-transform hover:scale-105"
    >
      <ArrowLeft size={24} />
    </button>
  );
};

const AuthAwareDecorations = () => {
  const location = useLocation();
  if (location.pathname === "/login") return null;
  if (location.pathname === "/login-sms") return <MascoteLia />;
  return <UserCorner />;
};


const VideoNotifications = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [news,setNews] = useState<import("@/data/lemosPlayConfig").PlayEntry[]>([]);
  const [open,setOpen] = useState(false);
  const [speaking,setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [loadError,setLoadError]=useState(false);
  useEffect(()=>{
    if(location.pathname!=="/")return;
    let alive=true, sequence=0;
    const refresh=async()=>{
      const request=++sequence;
      try{
        const {data:session,error:authError}=await supabase.auth.getSession();
        if(authError)throw authError;
        const uid=session.session?.user.id;
        const db=supabase as any;
        const {data,error}=await db.from("video_announcements").select("video_id,title,poster").order("published_at",{ascending:false});
        if(error)throw error;
        let seen=new Set<string>();
        if(uid){
          const reads=await db.from("video_announcement_reads").select("video_id").eq("user_id",uid);
          if(reads.error)throw reads.error;
          seen=new Set((reads.data??[]).map((r:{video_id:string})=>r.video_id));
        }
        const {loadConfig}=await import("@/data/lemosPlayConfig");
        const cfg=loadConfig();
        const all=[...cfg.filmes,...cfg.musicas,...cfg.louvores,...cfg.series.flatMap(g=>g.videos)];
        if(alive&&request===sequence){
          setNews((data??[]).filter((r:any)=>!seen.has(r.video_id)).flatMap((r:any)=>{
            const v=all.find(v=>v.id===r.video_id && v.enabled!==false);
            return v?[{...v,title:r.title,poster:r.poster||v.poster}]:[];
          }));
          setLoadError(false);
        }
      }catch{if(alive&&request===sequence){setNews([]);setLoadError(true);}}
    };
    void refresh();
    const timer=window.setInterval(refresh,15000);
    window.addEventListener("focus",refresh);
    const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{window.setTimeout(()=>{if(alive)void refresh();},0);});
    return()=>{alive=false;clearInterval(timer);window.removeEventListener("focus",refresh);subscription.unsubscribe();};
  },[location.pathname]);
  const stop=()=>{
    const audio=audioRef.current;
    audioRef.current=null;
    if(audio){audio.onended=null;audio.onerror=null;audio.pause();}
    setSpeaking(false);
  };
  useEffect(()=>{if(location.pathname!=="/"){stop();setOpen(false);}},[location.pathname]);
  useEffect(()=>()=>{audioRef.current?.pause();},[]);
  const watch=(v:import("@/data/lemosPlayConfig").PlayEntry)=>{
    stop();
    setOpen(false);
    navigate("/lemosplay?video="+encodeURIComponent(v.id));
  };
  const ringBell=()=>{
    // Short, original bell chime; no external audio download.
    let delay=0;
    try {
      const ctx=new AudioContext();
      void ctx.resume().catch(()=>{});
      [1046.5,783.99].forEach((frequency,i)=>{
        const at=ctx.currentTime+i*0.14;
        [1,2.01].forEach((partial,j)=>{
          const tone=ctx.createOscillator();
          const gain=ctx.createGain();
          tone.type="sine";tone.frequency.value=frequency*partial;
          gain.gain.setValueAtTime(0.001,at);
          gain.gain.exponentialRampToValueAtTime(j?0.025:0.09,at+0.012);
          gain.gain.exponentialRampToValueAtTime(0.001,at+0.28);
          tone.connect(gain);gain.connect(ctx.destination);
          tone.start(at);tone.stop(at+0.29);
        });
      });
      window.setTimeout(()=>void ctx.close().catch(()=>{}),500);
      delay=450;
    }catch{}
    return delay;
  };
  const pending=news.length>0;
  const bellUnlocked=useRef(false);
  useEffect(()=>{
    const unlock=()=>{bellUnlocked.current=true;};
    window.addEventListener("pointerdown",unlock);
    window.addEventListener("keydown",unlock);
    return()=>{window.removeEventListener("pointerdown",unlock);window.removeEventListener("keydown",unlock);};
  },[]);
  useEffect(()=>{
    if(!pending||open||speaking||location.pathname!=="/")return;
    const play=()=>{if(bellUnlocked.current&&!document.hidden&&!Array.from(document.querySelectorAll('audio,video')).some(el=>!(el as HTMLMediaElement).paused)&&!window.speechSynthesis?.speaking)ringBell();};
    const first=window.setTimeout(play,1000);
    const timer=window.setInterval(play,15000);
    const unlock=()=>{bellUnlocked.current=true;play();window.removeEventListener("pointerdown",unlock);window.removeEventListener("keydown",unlock);};
    if(!bellUnlocked.current){window.addEventListener("pointerdown",unlock);window.addEventListener("keydown",unlock);}
    return()=>{clearTimeout(first);clearInterval(timer);window.removeEventListener("pointerdown",unlock);window.removeEventListener("keydown",unlock);};
  },[pending,open,speaking,location.pathname]);
  const announce=()=>{
    if(open){stop();setOpen(false);return;}
    setOpen(true);
    if(!news.length)return;
    const delay=ringBell();
    window.dispatchEvent(new CustomEvent("lemos:lia-context",{detail:null}));
    window.speechSynthesis?.cancel();
    const audio=new Audio("/audio/lia/lia-novo-video.mp3");
    audioRef.current=audio;
    setSpeaking(true);
    audio.onended=()=>{if(audioRef.current!==audio)return;audioRef.current=null;setSpeaking(false);if(news.length===1)watch(news[0]);};
    const failed=()=>{if(audioRef.current===audio){audioRef.current=null;setSpeaking(false);}};
    audio.onerror=failed;
    window.setTimeout(()=>{if(audioRef.current===audio)void audio.play().catch(failed);},delay);
  };
  if(location.pathname!=="/")return null;
  return <div className="fixed right-3 sm:right-4 top-[39px] min-[390px]:top-[43px] sm:top-[48px] -translate-y-1/2 z-[105]"><style>{`@keyframes newsBellPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}} @keyframes newsBellSwing{0%,50%,100%{transform:rotate(0)}10%,30%{transform:rotate(25deg)}20%,40%{transform:rotate(-25deg)}}`}</style>
    <button aria-label="Notificações de vídeos" aria-expanded={open} style={pending?{animation:"newsBellPulse 1.4s ease-in-out infinite"}:undefined} onClick={announce} className={`relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border-2 border-yellow-200 bg-gradient-to-br from-yellow-50 via-amber-200 to-amber-600 shadow-[0_0_14px_#facc15,0_4px_8px_#854d0e80] ${news.length?" ring-4 ring-yellow-300/80":""}`}><svg viewBox="0 0 64 64" style={pending?{animation:"newsBellSwing 1.4s ease-in-out infinite",transformOrigin:"50% 12%"}:undefined} className={`h-12 w-12 sm:h-16 sm:w-16 ${pending?"origin-top":""}`} aria-hidden="true"><defs><linearGradient id="newsBellGold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff9b5"/><stop offset=".35" stopColor="#ffd83d"/><stop offset=".7" stopColor="#e9a009"/><stop offset="1" stopColor="#9a5804"/></linearGradient></defs><g fill="url(#newsBellGold)" stroke="#985708" strokeWidth="1.5"><circle cx="32" cy="9" r="4"/><path d="M11 45c7-5 8-11 8-21a13 13 0 0 1 26 0c0 10 1 16 8 21q-21 9-42 0Z"/><ellipse cx="32" cy="46" rx="21" ry="5"/><circle cx="32" cy="52" r="5"/></g><path d="M24 18q-4 7-3 16" stroke="#fff9d0" strokeWidth="4" strokeLinecap="round" fill="none"/><path d="M9 15l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff"/>{news.length>0&&<g stroke="#fff5a0" strokeWidth="3" strokeLinecap="round" fill="none"><path d="M6 31Q1 24 6 17M58 17Q63 24 58 31"/></g>}</svg>{news.length>0&&<span className="absolute -right-1 -top-1 rounded-full border-2 border-white bg-red-600 px-2 text-base font-bold text-white shadow-md">{news.length}</span>}</button>
    {open&&<section className="absolute right-0 mt-2 max-h-[65vh] overflow-y-auto w-[min(85vw,320px)] rounded-2xl border border-amber-300 bg-white p-4 text-amber-950 shadow-xl"><button className="float-right p-1" aria-label="Fechar" onClick={()=>{stop();setOpen(false);}}>✕</button><h3 className="font-bold">Central de Notificações</h3>{news.length?<><LiaNarrationText text="Oba! Temos novidades!" speaking={speaking} audio={audioRef.current} className="my-2"/>{speaking&&<p role="status" className="text-sm">🔊 LIA está falando...</p>}{news.map(v=><button key={v.id} className="my-2 flex w-full items-center gap-3 rounded-lg bg-amber-100 p-2 text-left" onClick={()=>watch(v)}>{v.poster&&<img src={v.poster} alt="" className="h-24 w-16 rounded object-contain"/>}<span>{v.title}<span className="block text-sm font-bold">▶ Assistir</span></span></button>)}</>:<p className="my-2 text-sm">{loadError?"Não foi possível consultar as novidades.":"Nenhuma novidade."}</p>}</section>}
  </div>;
};

// Sons globais centralizados em main.tsx.
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AutoUpdater />
        <AuthBootstrap />
        <AnalyticsTracker />
        <RouteMetaSync />
        <ChristmasTheme />
        {/* MysticBackground removed to improve page load performance */}
        <AuthAwareDecorations /><VideoNotifications />
        <LemosBottomNav />
        <GlobalBackArrow />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/login-sms" element={<SmsLogin />} />
            <Route element={<RequireEntry />}>
              <Route path="/" element={<Index />} />
              <Route path="/biblia" element={<Biblia />} />
              <Route path="/louvores" element={<Louvores />} />
              <Route path="/musicas" element={<Louvores />} />
              <Route path="/historias-do-dia" element={<HistoriasDoDia />} />
               <Route path="/devocionais" element={<Devocionais />} />
               <Route path="/jogos" element={<Jogos />} />
              <Route path="/pedidos-oracao" element={<PedidosOracao />} />
              <Route path="/atividades" element={<Atividades />} />
              <Route path="/album" element={<Album />} />
              <Route path="/tesouros" element={<TesourosDaPalavra />} />
              <Route path="/config" element={<AdminOnly><Configuracao /></AdminOnly>} />
              <Route path="/estatisticas" element={<AdminOnly><Estatisticas /></AdminOnly>} />
              <Route path="/lemosplay" element={<LemosPlay />} />
              <Route path="/historias-biblicas" element={<HistoriasBiblicas />} />
              <Route path="/galeria-artistas" element={<StoryGalleryPage />} />
              <Route path="/familia" element={<Familia />} />
              <Route path="/admin/whatsapp" element={<AdminOnly><AdminWhatsapp /></AdminOnly>} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
        {/* Rodapé fixo (oculto no Álbum) */}
        <GlobalFooter />


      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
