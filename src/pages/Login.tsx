import LiaNarrationText from "@/components/LiaNarrationText";
import { useEffect, useRef, useState, type FormEvent } from "react";
import loginBackground from "@/assets/login-optimized.webp";
import googleIcon from "@/assets/login-google-icon.webp";
import emailIcon from "@/assets/login-email-icon.webp";
import liaIcon from "@/assets/login-lia-icon.webp";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Volume2, VolumeX, X } from "lucide-react";
import InstallShortcut from "@/components/InstallShortcut";

/** Acesso da família por Google ou link de e-mail. */
export default function Login() {
  const [busy, setBusy] = useState<"google" | "email" | null>(null);
  const busyRef = useRef<"google" | "email" | null>(null);
  const [pressed, setPressed] = useState<"google" | null>(null);
  const [emailLoginOpen, setEmailLoginOpen] = useState(false);
  const [emailAddress, setEmailAddress] = useState("");
  const [liaOpen, setLiaOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loginHelp = "Oi estrelinha!\n\nQue alegria ter você aqui!\n\nBem-vindo ao nosso cantinho de fé, amor e diversão!\n\nPeça ajuda ao papai ou à mamãe para entrar pelo Google ou pelo envelopinho para receber seu link por e-mail.\n\nQuer deixar tudo mais facinho? Toque em Baixar o atalho em seu celular, espere um pouquinho e prontinho!\n\nAgora é só brincar, aprender e descobrir as maravilhas de Deus!\n\nNunca se esqueça: Jesus ama muito você!\n\nE nós também!";
  useEffect(() => () => { audioRef.current?.pause(); window.speechSynthesis?.cancel(); }, []);
  const stopSpeech = () => {
    audioRef.current?.pause();
    audioRef.current = null;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };
  const toggleSpeech = () => {
    if (speaking) { stopSpeech(); return; }
    window.speechSynthesis?.cancel();
    const audio = new Audio("/audio/lia/lia-login.mp3");
    audio.loop = false;
    audioRef.current = audio;
    setSpeaking(true);
    audio.onended = () => { if (audioRef.current === audio) { audioRef.current = null; setSpeaking(false); } };
    audio.onerror = () => { if (audioRef.current === audio) { audioRef.current = null; setSpeaking(false); toast({ title: "Não foi possível carregar a gravação da LIA." }); } };
    void audio.play().catch(() => { if (audioRef.current === audio) { audioRef.current = null; setSpeaking(false); toast({ title: "Toque novamente para ouvir a LIA." }); } });
  };
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    let authEventReceived = false;
    const resumeIfAuthenticated = (hasUser: boolean) => {
      if (active && hasUser && !busyRef.current) navigate("/", { replace: true });
    };
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventReceived = true;
      resumeIfAuthenticated(Boolean(session?.user));
    });
    void supabase.auth.getSession().then(({ data }) => {
      if (!authEventReceived) resumeIfAuthenticated(Boolean(data.session?.user));
    }).catch(() => { /* O usuário ainda pode iniciar o login imediatamente. */ });
    // O botão volta a funcionar caso o usuário retorne do Google sem concluir.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        busyRef.current = null;
        setBusy(null);
        setPressed(null);
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => { active = false; listener.subscription.unsubscribe(); window.removeEventListener("pageshow", onPageShow); };
  }, [navigate]);

  const playTap = () => {
    try {
      const AudioContextClass = window.AudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(660, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.17);
      oscillator.onended = () => void ctx.close();
    } catch { /* audio may be unavailable */ }
  };

  const animateTap = (provider: "google") => {
    setPressed(provider);
    window.setTimeout(() => setPressed(null), 550);
  };

  const enterWithGoogle = async () => {
    if (busyRef.current) return;
    busyRef.current = "google";
    setBusy("google");
    playTap();
    animateTap("google");
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + "/auth/callback", skipBrowserRedirect: true },
      });
      if (error) throw error;
      if (!data.url) throw new Error("O Google não retornou um endereço de acesso.");
      // Uma única navegação explícita, sem desbloquear o botão antes do redirecionamento.
      window.location.assign(data.url);
    } catch (error) {
      busyRef.current = null;
      setBusy(null);
      toast({
        title: "Não foi possível entrar com Google",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      });
    }
  };


  const enterWithEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busyRef.current) return;
    const email = emailAddress.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast({ title: "Informe um e-mail válido", variant: "destructive" });
      return;
    }
    playTap();
    busyRef.current = "email";
    setBusy("email");
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin + "/auth/callback", shouldCreateUser: true },
      });
      if (error) throw error;
      toast({ title: "Confira seu e-mail", description: "Se o endereço estiver habilitado, você receberá um link para entrar." });
      setEmailLoginOpen(false);
    } catch (error) {
      toast({ title: "Não foi possível enviar o link", description: error instanceof Error ? error.message : "Tente novamente.", variant: "destructive" });
    } finally {
      busyRef.current = null;
      setBusy(null);
    }
  };

  return (
    <main className="lemos-login-page fixed inset-0 w-full overflow-x-hidden overflow-y-auto bg-[var(--lemos-scenery-base)]" aria-label="Entrar no Lemos a Palavra">
      <div className="lemos-login-frame relative mx-auto min-h-[100dvh] w-full max-w-[720px] overflow-hidden">
        <img
          src={loginBackground}
          alt="Imagem de boas-vindas da página de login do Lemos a Palavra"
          className="absolute inset-0 h-full w-full object-cover object-center"
          style={{ opacity: 1, maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.7) 25%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.5) 75%, rgba(0,0,0,0.4) 100%)", WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.7) 25%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.5) 75%, rgba(0,0,0,0.4) 100%)" }}
        />
        <div className="lemos-login-content relative z-10 flex min-h-[100dvh] flex-col items-center px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="lemos-login-spacer flex-1 min-h-[8vh]" />
          <style>{`
            @keyframes loginIconFloat { 0%,100% { transform: scale(1); filter: drop-shadow(0 0 5px rgba(255,255,255,.3)); } 50% { transform: scale(1.12); filter: drop-shadow(0 0 18px rgba(255,215,70,.9)); } }
            @keyframes loginIconGlow { 0%,100% { opacity: 1; } 50% { opacity: .96; } }
            @keyframes loginIconPop { 0% { transform: scale(1); } 35% { transform: scale(.86) rotate(-8deg); } 65% { transform: scale(1.2) rotate(6deg); } 100% { transform: scale(1); } }
            .google-login-floating { animation: loginIconFloat 2.6s ease-in-out infinite, loginIconGlow 2.6s ease-in-out infinite; will-change: transform; }
            .google-login-pressed { animation: loginIconPop .55s ease-out, loginIconGlow 2.6s ease-in-out infinite; }
            @keyframes loginRingPulse { 0%,100% { transform: scale(.96); opacity: .75; box-shadow: 0 0 12px 3px rgba(255,213,50,.65), inset 0 0 9px rgba(255,247,150,.65); } 50% { transform: scale(1.13); opacity: 1; box-shadow: 0 0 28px 10px rgba(255,220,60,.95), inset 0 0 18px rgba(255,255,190,.9); } }
            .login-glow-ring::before { content: ""; position: absolute; inset: 1px; border-radius: 9999px; border: 3px solid rgba(255,220,65,.95); pointer-events: none; animation: loginRingPulse 2.6s ease-in-out infinite; }
            .login-glow-ring::after { content: "✦"; position: absolute; right: 0; top: -14px; color: #fff8a5; font-size: 25px; text-shadow: 0 0 9px #fff, 0 0 18px #ffd700; pointer-events: none; animation: loginSparkle 2.4s ease-in-out infinite; }
            @keyframes loginArtworkFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
            @keyframes loginSparkle { 0%,100% { opacity: .25; transform: scale(.92); } 50% { opacity: .9; transform: scale(1.13); } }
            .login-artwork-float { animation: loginArtworkFloat 3s ease-in-out infinite; }
            .login-sparkle { animation: loginSparkle 2.4s ease-in-out infinite; }
            @media (prefers-reduced-motion: reduce) { .login-motion, .login-artwork-float, .login-sparkle { animation: none !important; } }
          `}</style>
          <section className="relative z-20 mt-auto flex w-full max-w-[520px] flex-col items-center" aria-label="Escolha como entrar e conheça a LIA">
            {/* Ícones individuais visíveis, acima da LIA, sem sobreposição. */}
            <div className="relative z-30 mb-3 flex w-full items-center justify-center gap-7 sm:gap-10">
              <button type="button" disabled={busy !== null} onClick={() => void enterWithGoogle()} aria-busy={busy === "google"} aria-label="Entrar com Google" title="Entrar com Google" className="lemos-login-provider group relative flex h-[clamp(78px,24vw,112px)] w-[clamp(78px,24vw,112px)] shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 disabled:opacity-60">
                <img src={googleIcon} alt="Google" draggable={false} className={`pointer-events-none login-motion ${pressed === "google" ? "google-login-pressed" : "google-login-floating"} h-full w-full object-contain drop-shadow-[0_0_18px_rgba(255,215,60,.95)] group-hover:brightness-125`} />
              </button>
              <button type="button" disabled={busy !== null} onClick={() => { playTap(); setEmailLoginOpen(value => !value); }} aria-label="Entrar por e-mail" title="Entrar por e-mail" className="lemos-login-provider group relative flex h-[clamp(78px,24vw,112px)] w-[clamp(78px,24vw,112px)] shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 disabled:opacity-60">
                <img src={emailIcon} alt="E-mail" draggable={false} className="pointer-events-none login-motion google-login-floating h-full w-full object-contain drop-shadow-[0_0_18px_rgba(255,215,60,.95)] group-hover:brightness-125" style={{ animationDelay: ".7s" }} />
              </button>
            </div>
            {busy === "google" && <p role="status" className="absolute bottom-full mb-2 rounded-full bg-amber-50/95 px-3 py-1 text-center text-sm font-bold text-amber-950">Abrindo Google...</p>}
            <button type="button" onClick={() => { playTap(); setLiaOpen(true); if (!speaking && !audioRef.current) toggleSpeech(); }} aria-label="Conversar com a LIA — Posso Ajudar?" title="Posso Ajudar?" className="lemos-login-lia group relative mt-3 w-[min(62vw,245px)] border-0 bg-transparent p-0">
              <img src={liaIcon} alt="LIA — Posso Ajudar?" className="login-artwork-float login-motion h-auto w-full object-contain drop-shadow-[0_0_10px_rgba(255,215,75,.5)] group-hover:brightness-110" />
            </button>
            {emailLoginOpen && (
              <form onSubmit={enterWithEmail} className="fixed left-1/2 top-1/2 z-50 flex w-[min(320px,90vw)] -translate-x-1/2 -translate-y-1/2 flex-col gap-2 rounded-xl border-2 border-amber-300 bg-slate-950/95 p-3 shadow-xl">
                <label htmlFor="lemos-email-login" className="text-center text-xs font-semibold text-white">Receber link de acesso no e-mail</label>
                <input id="lemos-email-login" type="email" autoComplete="email" required value={emailAddress} onChange={event => setEmailAddress(event.target.value)} placeholder="seuemail@exemplo.com" className="h-11 rounded-md border border-slate-300 bg-white px-3 text-slate-950 placeholder:text-slate-500" />
                <button type="submit" disabled={busy !== null} className="rounded-md bg-amber-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-60">{busy === "email" ? "Enviando..." : "Enviar link de acesso"}</button>
                <button type="button" onClick={() => setEmailLoginOpen(false)} className="text-sm font-semibold text-white underline">Fechar</button>
              </form>
            )}
            {liaOpen && (
              <div role="dialog" aria-label="Ajuda da LIA no login" className="lemos-login-help fixed bottom-[calc(245px+env(safe-area-inset-bottom,0px))] sm:bottom-[calc(280px+env(safe-area-inset-bottom,0px))] left-1/2 z-50 w-[min(340px,92vw)] -translate-x-1/2 rounded-[20px] border-[3px] border-amber-400 bg-white p-3 text-slate-900 shadow-[0_0_14px_rgba(255,200,35,.8)]">
                <div aria-hidden="true" className="pointer-events-none absolute -bottom-[13px] left-[22%] h-[23px] w-[23px] rotate-45 border-b-[3px] border-r-[3px] border-amber-400 bg-white" />
                <div className="relative flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="max-h-[min(50dvh,330px)] overflow-y-auto overscroll-contain">
                      <LiaNarrationText text={loginHelp} speaking={speaking} audio={audioRef.current} className="text-[13px] font-medium leading-[1.35] text-slate-900" paragraphClasses={["","mt-2","mt-2","mt-2","mt-2","mt-2","mt-3 text-center text-[15px] font-extrabold leading-snug","text-center text-[15px] font-extrabold leading-snug"]}/>
                      <div className="mt-3 border-t border-amber-200 pt-3"><p className="mb-2 text-center text-xs font-bold text-amber-900">Baixe o atalho para acessar mais rápido!</p><InstallShortcut compact /></div>
                    </div>
                  </div>
                  <button type="button" onClick={toggleSpeech} aria-label={speaking ? "Parar gravação" : "Ouvir gravação da LIA"} title={speaking ? "Parar gravação" : "Ouvir gravação da LIA"} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-amber-400 bg-green-700 text-white shadow-[0_2px_6px_rgba(0,0,0,.35)] hover:bg-green-600">{speaking ? <VolumeX size={19} /> : <Volume2 size={19} />}</button>
                  <button type="button" onClick={() => { setLiaOpen(false); stopSpeech(); }} aria-label="Fechar ajuda" className="absolute -right-1 -top-1 translate-x-1/2 -translate-y-1/2 rounded-full bg-white p-1 text-slate-700 shadow-sm"><X size={15} /></button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
