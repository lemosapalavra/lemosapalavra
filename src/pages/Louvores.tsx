import { recordVideoAudience } from "@/lib/videoAudience";
import { useState, useEffect, useMemo, useRef } from "react";
import { Play, Lock, LockOpen } from "lucide-react";
import { normalizeVideo } from "@/lib/videoEmbed";
import VideoSideActions from "@/components/VideoSideActions";
import PageHeader from "@/components/PageHeader";
import CoinBadge from "@/components/CoinBadge";
import { awardOnce } from "@/hooks/useCoins";
import { COINS } from "@/data/coinRewards";
import { loadConfig, type PlayEntry } from "@/data/lemosPlayConfig";
import { getListenEntries, type ListenCategory } from "@/data/listenCatalog";
import { markSeen } from "@/lib/newContent";
import { louvoresTitles } from "@/data/contentIndex";
import { HIDDEN_VIDEOS, unlockHiddenVideos, lockHiddenVideos } from "@/data/hiddenVideos";
import { getWatchStatus, resumeSeconds, readPositions, savePositions } from "@/lib/watchProgress";
import VideoWatchStatus from "@/components/VideoWatchStatus";
const POSITION_KEY = "lemos:ouca:progress";

export default function Louvores() {
  const [playing, setPlaying] = useState<PlayEntry | null>(null);
  useEffect(() => {
    document.body.classList.toggle("lemos-video-playing", Boolean(playing));
    return () => document.body.classList.remove("lemos-video-playing");
  }, [playing]);
  useEffect(()=>{if(playing) void recordVideoAudience(playing.title,"Ouça","aberto");},[playing?.id]);
  const audienceDone = useRef<string|null>(null);
  useEffect(()=>{audienceDone.current=null;},[playing?.id]);
  const [viewed, setViewed] = useState<Record<string, boolean>>(() => { try { return JSON.parse(localStorage.getItem("lemos_media_viewed") || "{}"); } catch { return {}; } });
  const [progress, setProgress] = useState(() => readPositions(POSITION_KEY));
  const writePosition = (id: string, t: number, d: number, done = false) => {
    const all = readPositions(POSITION_KEY);
    if (!done && (!Number.isFinite(t) || !Number.isFinite(d) || t <= 0 || d <= 0 || all[id]?.done)) return;
    all[id] = { t, d, updated: Date.now(), ...(done ? { done: true } : {}) };
    savePositions(POSITION_KEY, all);
  };
  useEffect(() => { if (!playing) setProgress(readPositions(POSITION_KEY)); }, [playing]);
  const playback = useMemo(() => {
    if (!playing) return null;
    const media = normalizeVideo(playing.src || "", true);
    const p = readPositions(POSITION_KEY)[playing.id];
    const start = getWatchStatus(p, `ouca:${playing.id}`, viewed[`ouca:${playing.id}`]).completed ? 0 : resumeSeconds(p);
    if (start > 0 && media.kind === "youtube") media.embedUrl += "&start=" + Math.floor(start);
    return { ...media, start };
  }, [playing]);
  const [playingCategory, setPlayingCategory] = useState<ListenCategory>("musicas");
  const [config, setConfig] = useState(() => loadConfig());
  const [hiddenUnlocked, setHiddenUnlocked] = useState(false);
  const [askingPassword, setAskingPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [pendingHidden, setPendingHidden] = useState<string | null>(null);
  useEffect(() => {
    const back = (event: Event) => {
      if (askingPassword) { event.preventDefault(); setAskingPassword(false); setPendingHidden(null); }
      else if (playing) { event.preventDefault(); setPlaying(null); }
    };
    window.addEventListener("lemos:back", back);
    return () => window.removeEventListener("lemos:back", back);
  }, [askingPassword, playing]);

  useEffect(() => { markSeen("louvores", louvoresTitles); lockHiddenVideos(); }, []);
  useEffect(() => {
    const sync = () => setConfig(loadConfig());
    window.addEventListener("lemos_play_config_change", sync);
    return () => window.removeEventListener("lemos_play_config_change", sync);
  }, []);

  const musicas = useMemo(() => getListenEntries(config, "musicas"), [config]);
  const louvores = useMemo(() => getListenEntries(config, "louvores"), [config]);
  const openVideo = (item: PlayEntry, category: ListenCategory) => {
    setPlayingCategory(category);
    setPlaying(item);
  };
  const completeVideo = (item: PlayEntry, category: ListenCategory) => {
    const p = readPositions(POSITION_KEY)[item.id];
    writePosition(item.id, p?.d || 0, p?.d || 0, true);
    if(audienceDone.current!==item.id){audienceDone.current=item.id;void recordVideoAudience(item.title,"Ouça","concluido");}
    setViewed(prev => { const next = { ...prev, [`ouca:${item.id}`]: true }; localStorage.setItem("lemos_media_viewed", JSON.stringify(next)); return next; });
    awardOnce(`ouca:${item.id}`, category === "louvores" ? COINS.louvor : COINS.musica, `Você assistiu "${item.title}"`);
  };
  const playerFrame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (!playing) return;
    const media = playback;
    if (!media) return;
    if (media.kind !== "vimeo" && media.kind !== "bunny" && media.kind !== "youtube") return;
    const frame = playerFrame.current;
    if (!frame) return;
    const origin = new URL(media.embedUrl).origin;
    const subscribe = () => {
      if (media.kind === "youtube") {
        frame.contentWindow?.postMessage(JSON.stringify({event:"listening"}), origin);
        frame.contentWindow?.postMessage(JSON.stringify({event:"command",func:"addEventListener",args:["onStateChange"]}), origin);
      } else ["ended", "timeupdate", "ready"].forEach(value => frame.contentWindow?.postMessage(JSON.stringify({method:"addEventListener",value}), origin));
    };
    let observedTime = 0, observedDuration = 0;
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow || event.origin !== origin) return;
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data?.event === "ready") { subscribe(); if (media.start > 0) frame.contentWindow?.postMessage(JSON.stringify({method:"setCurrentTime",value:media.start}), origin); }
        if (media.kind === "youtube" && data?.event === "infoDelivery") {
          if (Number.isFinite(data.info?.currentTime)) observedTime = data.info.currentTime;
          if (Number.isFinite(data.info?.duration)) observedDuration = data.info.duration;
          writePosition(playing.id, observedTime, observedDuration);
        }
        if (data?.event === "timeupdate") { const values = data.data || data.value; if (values) writePosition(playing.id, Number(values.seconds), Number(values.duration)); }
        if (data?.event === "ended" || (media.kind === "youtube" && ((data?.event === "onStateChange" && data.info === 0) || (data?.event === "infoDelivery" && data.info?.playerState === 0)))) completeVideo(playing, playingCategory);
      } catch { /* ignore unrelated messages */ }
    };
    frame.addEventListener("load", subscribe);
    window.addEventListener("message", receive);
    subscribe();
    return () => { frame.removeEventListener("load", subscribe); window.removeEventListener("message", receive); };
  }, [playing, playingCategory]);
  const featured = useMemo(() => config.musicas.find(item => item.title.toLocaleLowerCase("pt-BR").includes("ele é o meu irmão") && item.enabled !== false), [config]);

  if (playing && playback) {
    const media = playback;
    return (
      <div className="fixed inset-0 z-[10000] bg-black flex items-center justify-center animate-in fade-in zoom-in duration-300">
        <VideoSideActions videoId={`ouca:${playing.id}`} title={playing.title} src={playing.src} onClose={()=>setPlaying(null)} />
        {playing.src ? (
          <div className="absolute inset-0 w-full h-full bg-black">{media.kind === "mp4" ? <video src={playing.src} poster={playing.poster} className="w-full h-full bg-black object-cover" controls controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture onContextMenu={(e) => e.preventDefault()} autoPlay playsInline preload="metadata" onLoadedMetadata={(e) => { if (media.start > 0 && media.start < e.currentTarget.duration) e.currentTarget.currentTime = media.start; }} onTimeUpdate={(e) => writePosition(playing.id, e.currentTarget.currentTime, e.currentTarget.duration)} onPause={(e) => writePosition(playing.id, e.currentTarget.currentTime, e.currentTarget.duration)} onSeeked={(e) => writePosition(playing.id, e.currentTarget.currentTime, e.currentTarget.duration)} onEnded={() => completeVideo(playing, playingCategory)} /> : <iframe ref={playerFrame} src={media.embedUrl} title={playing.title} className="w-full h-full bg-black" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}</div>
        ) : (
          <div className="max-w-md mx-auto text-center text-white p-6">
            <h2 className="font-display text-3xl font-bold mb-3">Vídeo em atualização</h2>
            <p className="text-white/80">O link antigo estava quebrado e foi removido para não exibir erro 404.</p>
          </div>
        )}
      </div>
    );
  }




  const renderSection = (title: string, items: PlayEntry[], category: ListenCategory) => (
    <section className="mb-9" aria-label={title}>
      <h2 className="text-xl sm:text-3xl font-extrabold px-3 sm:px-12 mb-4">{title} <span className="text-sm font-normal text-zinc-300">({items.length})</span></h2>
      {items.length ? (
        <div className="lemos-listen-grid flex flex-nowrap gap-3 sm:gap-5 px-3 sm:px-12 pb-5 overflow-x-auto snap-x snap-proximity">
          {items.map(item => { const status = getWatchStatus(progress[item.id], `ouca:${item.id}`, viewed[`ouca:${item.id}`]); return (
            <div key={item.id} className="shrink-0 w-[clamp(112px,34vw,180px)] sm:w-[195px] snap-start rounded-xl overflow-hidden bg-zinc-900/80 hover:bg-zinc-800 transition">
              <button onClick={() => openVideo(item, category)} className="block min-w-0 w-full text-left group">
                <div className="aspect-[9/16] w-full overflow-hidden bg-zinc-800 relative">
                  {item.poster ? <img src={item.poster} alt="" loading="lazy" decoding="async" className={`absolute inset-0 block w-full h-full object-cover object-center group-hover:scale-105 transition-transform ${status.started ? "grayscale" : ""}`} /> : <Play className="absolute inset-0 m-auto h-12 w-12 text-amber-300" />}
                  <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/30 transition"><Play className="w-10 h-10 text-white fill-white" /></span>
                  <VideoWatchStatus pct={status.pct} completed={status.completed} />
                </div>
                <span className="block mt-2 text-sm font-semibold text-white line-clamp-2 min-h-[2.5rem]">{item.title}</span>
              </button>
              <CoinBadge amount={category === "louvores" ? COINS.louvor : COINS.musica} size="xs" />
            </div>
          ); })}
        </div>
      ) : <p className="text-zinc-300 px-5 sm:px-12 py-4">Nenhum conteúdo ativo nesta categoria.</p>}
    </section>
  );

  const tryUnlock = () => {
    if (unlockHiddenVideos(password)) {
      setHiddenUnlocked(true);
      setAskingPassword(false);
      setPassword("");
      setPasswordError(false);
      if (pendingHidden) {
        const video = HIDDEN_VIDEOS.find(v => v.id === pendingHidden);
        setPendingHidden(null);
        if (video) openHiddenVideo(video);
      }
    } else {
      setPasswordError(true);
    }
  };

  const openHiddenVideo = (video: (typeof HIDDEN_VIDEOS)[number]) => {
    setPlayingCategory("musicas");
    setPlaying({ id: video.playbackId ?? `oculto:${video.id}`, title: video.title, src: video.src, poster: video.poster } as PlayEntry);
    // A autorização vale somente para esta reprodução. Todos os vídeos
    // voltam a ficar bloqueados, inclusive se o usuário sair antes do fim.
    lockHiddenVideos();
    setHiddenUnlocked(false);
  };

  const handleHiddenClick = (video: (typeof HIDDEN_VIDEOS)[number]) => {
    if (hiddenUnlocked) {
      openHiddenVideo(video);
    } else {
      setPendingHidden(video.id);
      setPassword("");
      setPasswordError(false);
      setAskingPassword(true);
    }
  };

  const renderHiddenSection = () => (
    <section className="mb-9" aria-label="Vídeos ocultos">
      <h2 className="text-xl sm:text-3xl font-extrabold px-3 sm:px-12 mb-4 flex items-center gap-2">
        Vídeos ocultos <span className="text-sm font-normal text-zinc-300">({HIDDEN_VIDEOS.length})</span>
        {hiddenUnlocked ? (
          <button onClick={() => { lockHiddenVideos(); setHiddenUnlocked(false); }} title="Bloquear novamente" className="text-amber-300 hover:text-amber-200 transition"><LockOpen className="w-5 h-5" /></button>
        ) : (
          <Lock className="w-5 h-5 text-amber-300" />
        )}
      </h2>
      <div className="lemos-listen-grid flex flex-nowrap gap-3 sm:gap-5 px-3 sm:px-12 pb-5 overflow-x-auto snap-x snap-proximity">
        {HIDDEN_VIDEOS.map(video => { const id = video.playbackId ?? `oculto:${video.id}`; const status = getWatchStatus(progress[id], `ouca:${id}`, viewed[`ouca:${id}`]); return (
          <div key={video.id} className="shrink-0 w-[clamp(112px,34vw,180px)] sm:w-[195px] snap-start rounded-xl overflow-hidden bg-zinc-900/80 hover:bg-zinc-800 transition">
            <button onClick={() => handleHiddenClick(video)} className="block min-w-0 w-full text-left group">
              <div className="aspect-[9/16] w-full overflow-hidden bg-zinc-800 relative">
                <img src={video.poster} alt="" loading="lazy" decoding="async" className={`absolute inset-0 block w-full h-full object-cover object-center transition-transform ${hiddenUnlocked && !status.started ? "group-hover:scale-105" : "grayscale"}`} />
                {!hiddenUnlocked && (
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/40">
                    <Lock className="w-8 h-8 text-amber-300" />
                    <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wide">Senha mestra</span>
                  </span>
                )}
                {hiddenUnlocked && <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/30 transition"><Play className="w-10 h-10 text-white fill-white" /></span>}
                <VideoWatchStatus pct={status.pct} completed={status.completed} />
              </div>
              <span className="block mt-2 text-sm font-semibold text-white line-clamp-2 min-h-[2.5rem]">{video.title}</span>
            </button>
          </div>
        ); })}
      </div>
    </section>
  );

  return (
    <div className="lemos-media-page min-h-screen w-full min-w-0 max-w-full overflow-x-clip bg-black text-white">
      <style>{` .lemos-media-page .lemos-listen-grid { display:flex; flex-wrap:nowrap; max-width:100%; overflow-x:auto; overscroll-behavior-x:contain; scrollbar-width:thin; scrollbar-color:#a78b45 #27272a; -webkit-overflow-scrolling:touch; } .lemos-media-page .lemos-listen-grid > div { flex-shrink:0; } html:has(.lemos-media-page), body:has(.lemos-media-page) { scrollbar-width: none; } html:has(.lemos-media-page)::-webkit-scrollbar, body:has(.lemos-media-page)::-webkit-scrollbar { display: none; width: 0; }`}</style>
      <PageHeader title="Ouça" subtitle="Louvores e Músicas" />
      <section className="relative min-h-[140px] sm:min-h-[210px] flex items-center overflow-hidden bg-gradient-to-br from-amber-950 via-zinc-900 to-black">
        {featured?.src && <div className="absolute inset-0"><img src={featured.poster || "/images/aviao-ltr.webp"} alt="" decoding="async" className="absolute inset-0 block w-full h-full object-cover object-center lemos-scenery" /></div>}

        <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-12 py-5">
          <p className="text-amber-300 font-bold tracking-widest uppercase text-xs mb-2">Lemos a Palavra</p>
          <h1 className="font-display font-extrabold text-4xl sm:text-6xl mb-3">OUÇA</h1>
          
          {featured && <p className="mb-4 text-amber-300 text-sm font-bold">Em destaque: {featured.title}</p>}

        </div>
      </section>
      <main className="w-full max-w-[1600px] mx-auto py-5 sm:py-8 pb-28">
        {renderSection("Louvores", louvores, "louvores")}
        {renderSection("Músicas", musicas, "musicas")}
        {renderHiddenSection()}
      </main>
      {askingPassword && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setAskingPassword(false)}>
          <div className="w-full max-w-sm max-h-[calc(100dvh-32px)] overflow-y-auto rounded-2xl bg-zinc-900 p-4 sm:p-6 shadow-xl border border-amber-300/30" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-3">
              <Lock className="w-6 h-6 text-amber-300" />
              <h3 className="font-display text-xl font-bold">Vídeos ocultos</h3>
            </div>
            <p className="text-sm text-zinc-300 mb-4">Digite a senha mestra para assistir a estes vídeos.</p>
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              value={password}
              onChange={e => { setPassword(e.target.value); setPasswordError(false); }}
              onKeyDown={e => { if (e.key === "Enter") tryUnlock(); }}
              placeholder="Senha mestra"
              className={`w-full rounded-lg bg-zinc-800 px-4 py-3 text-white placeholder-zinc-500 outline-none border ${passwordError ? "border-red-500" : "border-zinc-700 focus:border-amber-300"}`}
            />
            {passwordError && <p className="mt-2 text-sm text-red-400 font-semibold">Senha incorreta. Tente novamente.</p>}
            <div className="mt-4 flex gap-2">
              <button onClick={tryUnlock} className="flex-1 rounded-full bg-amber-300 px-5 py-2.5 font-bold text-zinc-900 hover:bg-amber-200 transition">Desbloquear</button>
              <button onClick={() => setAskingPassword(false)} className="rounded-full bg-zinc-700 px-5 py-2.5 font-bold text-white hover:bg-zinc-600 transition">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
