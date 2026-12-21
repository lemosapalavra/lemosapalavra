import { supabase } from "@/integrations/supabase/client";
import { recordVideoAudience } from "@/lib/videoAudience";
import { useState, useEffect, useRef, useMemo } from "react";
import { Play, Info, ChevronLeft, ChevronRight, X, ListVideo, SkipForward, RotateCcw } from "lucide-react";
import lemosPlayLogo from "@/assets/lemos-play-logo.png";
import PageHeader from "@/components/PageHeader";
import ShareButton from "@/components/ShareButton";
import VideoActionsColumn from "@/components/VideoSideActions";
import LemosPlayAdminPanel from "@/components/LemosPlayAdminPanel";
import CoinBadge from "@/components/CoinBadge";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { loadConfig, type PlayEntry, type SeriesGroupCfg } from "@/data/lemosPlayConfig";
import { COINS } from "@/data/coinRewards";
import { awardOnce } from "@/hooks/useCoins";
import { getWatchStatus, resumeSeconds, readPositions, savePositions, type ProgressMap } from "@/lib/watchProgress";
import VideoWatchStatus from "@/components/VideoWatchStatus";

import { normalizeVideo } from "@/lib/videoEmbed";
import { markSeen } from "@/lib/newContent";
import { lemosPlayTitles } from "@/data/contentIndex";
import batalhaAnjosVid from "@/assets/lemos-play/a-batalha-dos-anjos.mp4.asset.json";
import batalhaAnjosThumb from "@/assets/lemos-play/batalha-anjos-thumb.png.asset.json";
import criacaoVid from "@/assets/lemos-play/a-criacao-v5.mp4.asset.json";
import criacaoThumb from "@/assets/lemos-play/a-criacao-thumb.png.asset.json";
import dezMandVid from "@/assets/lemos-play/os-10-mandamentos.mp4.asset.json";
import dezMandThumb from "@/assets/lemos-play/os-10-mandamentos-thumb.png.asset.json";
import noeVid from "@/assets/lemos-play/noe-e-a-arca.mp4.asset.json";
import noeThumb from "@/assets/lemos-play/noe-e-a-arca-thumb.png.asset.json";
import nascimentoJesusVid from "@/assets/lemos-play/nascimento-jesus.mp4.asset.json";
import nascimentoJesusThumb from "@/assets/lemos-play/nascimento-jesus-thumb.png.asset.json";




// Coin reward per category when finishing/watching content
const COIN_REWARDS: Record<string, number> = {
  Gênesis: COINS.genesis,
  Jesus: COINS.jesus,
  Filme: COINS.filme,
  Série: COINS.serie,
  Música: COINS.musica,
  Louvor: COINS.louvor,
};





interface PlayItem {
  id: string;
  title: string;
  src: string;
  thumb?: string;
  poster?: string;
  category: string;
}

const toPlay = (v: PlayEntry, category: string): PlayItem => {
  const n = normalizeVideo(v.src, false);
  return {
    id: v.id,
    title: v.title,
    src: v.src,
    poster: v.id === "raabe-jerico" ? "/Raabe-Cover.webp?v=20261211" : (v.poster || n.poster),
    category,
  };
};

const coverRatio = (title: string) => {
  const key = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const classic = ["os 10 mandamentos", "os dez mandamentos", "daniel na cova dos leoes", "apocalipse", "nascimento de jesus", "o batismo de jesus", "a tempestade", "jesus e a tempestade", "a cura do paralitico", "jesus expulsa demonios", "os irmaos esau e jaco", "esau e jaco", "jose do egito", "moises"];
  return classic.some(t => key === t || key.startsWith(t + " —") || key.startsWith(t + " -")) ? "2 / 3" : "9 / 16";
};

const PROGRESS_KEY = "lemosplay:progress";
const loadProgress = () => readPositions(PROGRESS_KEY);
const saveProgress = (p: ProgressMap) => savePositions(PROGRESS_KEY, p);

function Row({ title, items, onPlay, progress, onContinueSeries, getContinuationCount, emptyMessage }: { title: string; items: PlayItem[]; onPlay: (item: PlayItem) => void; progress: ProgressMap; onContinueSeries?: (item: PlayItem) => void; getContinuationCount?: (item: PlayItem) => number; emptyMessage?: string }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const scrollBy = (dx: number) => scrollerRef.current?.scrollBy({ left: dx, behavior: "smooth" });

  if (!items.length) {
    if (!emptyMessage) return null;
    return (
      <section className="mb-8">
        <h2 className="text-white font-bold text-lg sm:text-2xl mb-3 px-4 sm:px-12">{title}</h2>
        <div className="mx-4 sm:mx-12 rounded-xl border border-dashed border-white/20 bg-white/5 px-4 py-6 text-sm text-zinc-300 italic text-center">
          {emptyMessage}
        </div>
      </section>
    );
  }

  return (
    <section className="mb-8 group/row">
      <h2 className="text-white font-bold text-lg sm:text-2xl mb-3 px-4 sm:px-12">{title}</h2>
      <div className="relative">
        <button onClick={() => scrollBy(-600)} className="absolute left-0 top-0 bottom-0 z-10 w-12 bg-black/60 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 transition-opacity flex items-center justify-center text-white hover:bg-black/80" aria-label="Anterior">
          <ChevronLeft className="w-8 h-8" />
        </button>
        <div ref={scrollerRef} className="flex items-start gap-2 overflow-x-auto scroll-smooth px-4 sm:px-12 pb-3" style={{ scrollbarWidth: "none" }}>
          {items.map((item) => {
            const p = progress[item.id];
            const { pct, completed, started } = getWatchStatus(p, `video:${item.id}`);
            const contCount = getContinuationCount?.(item) ?? 0;
            return (
              <button key={item.id} onClick={() => onPlay(item)} style={{ aspectRatio: coverRatio(item.title) }} className="relative shrink-0 h-[249px] sm:h-[320px] w-auto rounded-lg overflow-hidden bg-zinc-900 hover:scale-105 hover:z-10 hover:ring-2 hover:ring-white transition-all duration-200 group/card">
                {item.poster ? (
                  <img src={item.poster} alt={item.title} className={`absolute inset-0 block w-full h-full object-center ${coverRatio(item.title) === "2 / 3" ? "object-cover" : "object-contain"} ${started ? "grayscale" : ""}`} loading="lazy" decoding="async" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-zinc-700 to-zinc-900 flex items-center justify-center">
                    <Play className="w-12 h-12 text-white/40" />
                  </div>
                )}
                
                {contCount > 0 && onContinueSeries && (
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => { e.stopPropagation(); e.preventDefault(); onContinueSeries(item); }}
                    title={`Ver série (${contCount} episódios)`}
                    className="absolute top-1 left-1 z-20 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-600/95 hover:bg-red-500 text-white text-[10px] font-bold shadow-lg cursor-pointer transition"
                  >
                    <ListVideo className="w-3.5 h-3.5" />
                    <span>+{contCount} ep.</span>
                  </span>
                )}
                <div className={`absolute inset-x-0 ${started ? "bottom-8" : "bottom-0"} bg-gradient-to-t from-black/80 to-transparent p-2 flex justify-end`}>
                  <CoinBadge amount={COIN_REWARDS[item.category] ?? 3} size="xs" />
                </div>
                <VideoWatchStatus pct={pct} completed={completed} />
              </button>
            );
          })}
        </div>
        <button onClick={() => scrollBy(600)} className="absolute right-0 top-0 bottom-0 z-10 w-12 bg-black/60 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 transition-opacity flex items-center justify-center text-white hover:bg-black/80" aria-label="Próximo">
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    </section>
  );
}

/* ============ Top 10 row (Netflix-style with big rank numerals) ============ */
function TopTenRow({ items, onPlay, progress }: { items: PlayItem[]; onPlay: (item: PlayItem) => void; progress: ProgressMap }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const scrollBy = (dx: number) => scrollerRef.current?.scrollBy({ left: dx, behavior: "smooth" });
  if (!items.length) return null;
  const top = items.slice(0, 10);
  return (
    <section className="mb-8 group/row">
      <h2 className="text-white font-bold text-lg sm:text-2xl mb-3 px-4 sm:px-12 flex items-center gap-2">
        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-red-600 text-white text-xs font-extrabold tracking-widest">TOP 10</span>
        <span>em Histórias hoje</span>
      </h2>
      <div className="relative">
        <button onClick={() => scrollBy(-600)} className="absolute left-0 top-0 bottom-0 z-10 w-12 bg-black/60 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 transition-opacity flex items-center justify-center text-white hover:bg-black/80" aria-label="Anterior">
          <ChevronLeft className="w-8 h-8" />
        </button>
        <div ref={scrollerRef} className="flex items-start gap-3 sm:gap-4 overflow-x-auto scroll-smooth px-4 sm:px-12 pb-3" style={{ scrollbarWidth: "none" }}>
          {top.map((item, idx) => {
            const rank = idx + 1;
            const p = progress[item.id];
            const { pct, completed, started } = getWatchStatus(p, `video:${item.id}`);
            return (
              <div key={item.id} className="relative shrink-0 flex items-end gap-0 sm:gap-1">
                <span
                  aria-hidden
                  className="select-none font-display font-black leading-none text-transparent text-[120px] sm:text-[180px] -mr-6 sm:-mr-10"
                  style={{
                    WebkitTextStroke: "3px #ffffff",
                    textShadow: "0 6px 24px rgba(0,0,0,0.7)",
                  }}
                >
                  {rank}
                </span>
                <button onClick={() => onPlay(item)} style={{ aspectRatio: coverRatio(item.title) }} className="relative shrink-0 h-[213px] sm:h-[284px] w-auto rounded-lg overflow-hidden bg-zinc-900 hover:scale-105 hover:z-10 hover:ring-2 hover:ring-white transition-all duration-200">
                  {item.poster ? (
                    <img src={item.poster} alt={item.title} className={`absolute inset-0 block w-full h-full object-center ${coverRatio(item.title) === "2 / 3" ? "object-cover" : "object-contain"} ${started ? "grayscale" : ""}`} loading="lazy" decoding="async" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-zinc-700 to-zinc-900 flex items-center justify-center">
                      <Play className="w-10 h-10 text-white/40" />
                    </div>
                  )}
                  {/* Título removido — já consta na capa */}
                  <VideoWatchStatus pct={pct} completed={completed} />
                </button>
              </div>
            );
          })}
        </div>
        <button onClick={() => scrollBy(600)} className="absolute right-0 top-0 bottom-0 z-10 w-12 bg-black/60 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 transition-opacity flex items-center justify-center text-white hover:bg-black/80" aria-label="Próximo">
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    </section>
  );
}

/** Vídeos desativados pelo admin não aparecem no site. */
const isOn = (v: PlayEntry) => v.enabled !== false;

export default function LemosPlay() {
  const isAdmin = useIsAdmin();
  const [adminOpen, setAdminOpen] = useState(false);
  const [cfg, setCfg] = useState(() => loadConfig());

  useEffect(() => { markSeen("lemosplay", lemosPlayTitles); }, []);

  useEffect(() => {
    const h = () => setCfg(loadConfig());
    window.addEventListener("lemos_play_config_change", h);
    return () => window.removeEventListener("lemos_play_config_change", h);
  }, []);

  const filmesPlay = useMemo(() => cfg.filmes.filter(isOn).map((v) => toPlay(v, "Filme")), [cfg]);
  const musicasPlay = useMemo(() => cfg.musicas.filter(isOn).map((v) => toPlay(v, "Música")), [cfg]);
  const louvoresPlay = useMemo(() => cfg.louvores.filter(isOn).map((v) => toPlay(v, "Louvor")), [cfg]);
  const seriesGroupItems = useMemo(
    () =>
      cfg.series.map((g: SeriesGroupCfg) => ({
        id: g.id,
        title: g.title,
        poster: g.icon,
        category: "Série",
        videos: g.videos.filter(isOn).map((v) => toPlay(v, "Série")),
      })),
    [cfg]
  );

  const [playing, setPlaying] = useState<PlayItem | null>(null);
  useEffect(()=>{if(playing) void recordVideoAudience(playing.title,"Veja","aberto");},[playing?.id]);
  // Oculta temporariamente os elementos globais durante a reprodução.
  useEffect(() => {
    document.body.classList.toggle("lemos-video-playing", Boolean(playing));
    return () => document.body.classList.remove("lemos-video-playing");
  }, [playing]);

  // Abre diretamente o vídeo indicado por um convite compartilhado.
  useEffect(() => {
    const videoId = new URLSearchParams(window.location.search).get("video");
    if (!videoId) return;
    const video = [...filmesPlay, ...musicasPlay, ...louvoresPlay, ...seriesGroupItems.flatMap((g) => g.videos)].find((item) => item.id === videoId);
    if (video) setPlaying(video);
  }, [filmesPlay, musicasPlay, louvoresPlay, seriesGroupItems]);


  const [playingGroupId, setPlayingGroupId] = useState<string | null>(null);
  const [openGroup, setOpenGroup] = useState<(typeof seriesGroupItems)[number] | null>(null);
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [resumePrompt, setResumePrompt] = useState<{ item: PlayItem; groupId: string | null; seconds: number } | null>(null);
  useEffect(() => {
    const back = (event: Event) => {
      if (resumePrompt) { event.preventDefault(); setResumePrompt(null); }
      else if (playing) { event.preventDefault(); setProgress(loadProgress()); setPlaying(null); if (playingGroupId) setOpenGroup(seriesGroupItems.find(g => g.id === playingGroupId) || null); }
      else if (openGroup) { event.preventDefault(); setOpenGroup(null); }
      else if (adminOpen) { event.preventDefault(); setAdminOpen(false); }
    };
    window.addEventListener("lemos:back", back);
    return () => window.removeEventListener("lemos:back", back);
  }, [resumePrompt, playing, playingGroupId, openGroup, adminOpen, seriesGroupItems]);
  useEffect(() => { if (!playing) setProgress(loadProgress()); }, [playing]);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  /** Vídeos já premiados nesta sessão — evita disparar recompensa/toast
   *  a cada `timeupdate` (4x por segundo) perto do fim, o que travava
   *  e fechava o player. */
  const awardedRef = useRef<Set<string>>(new Set());
  const audienceCompleted = useRef<string | null>(null);
  useEffect(() => { audienceCompleted.current = null; }, [playing?.id]);

  const awardVideoOnce = (id: string, category: string, title: string) => {
    const all = loadProgress();
    const previous = all[id];
    all[id] = { t: previous?.d || 0, d: previous?.d || 0, updated: Date.now(), done: true };
    saveProgress(all);
    if (audienceCompleted.current !== id) {
      audienceCompleted.current = id;
      void recordVideoAudience(title,"Veja","concluido");
      void (async()=>{try{const {data}=await supabase.auth.getSession();const uid=data.session?.user.id;if(!uid)return;const db=supabase as any;const {data:announcement}=await db.from("video_announcements").select("video_id").eq("video_id",id).maybeSingle();if(announcement)await db.from("video_announcement_reads").insert({user_id:uid,video_id:id});}catch{}})();
    }
    if (awardedRef.current.has(id)) return;
    awardedRef.current.add(id);
    const reward = COIN_REWARDS[category] ?? 3;
    awardOnce(`video:${id}`, reward, `Você assistiu "${title}"`);
  };

  // Salva sem alterar o estado do player: nenhuma atualização periódica do
  // React pode remontar ou recarregar o vídeo durante a reprodução.
  const writeProgress = (id: string, t: number, d: number) => {
    const all = loadProgress();
    if (!Number.isFinite(t) || !Number.isFinite(d) || d <= 0 || t <= 0 || all[id]?.done) return;
    all[id] = { t, d, updated: Date.now() };
    saveProgress(all);
  };


  // NOTE: auto-fullscreen was removed. In sandboxed/preview iframes the
  // Fullscreen API is disallowed and a rejected requestFullscreen could
  // cause the player UI to flicker/close on open ("video sai sozinho"
  // bug reported by the user). The native controls already expose a
  // fullscreen button if the user wants it.





  // Decide if we should ask user to resume or restart before playing.
  const requestPlay = (item: PlayItem, groupId: string | null = null) => {
    const p = loadProgress()[item.id];
    const seconds = resumeSeconds(p);
    if (seconds > 0 && !getWatchStatus(p, `video:${item.id}`).completed) {
      setResumePrompt({ item, groupId, seconds: Math.floor(seconds) });
      return;
    }
    if (p?.done || getWatchStatus(p, `video:${item.id}`).completed) {
      const all = loadProgress();
      delete all[item.id];
      saveProgress(all);
    }
    setPlayingGroupId(groupId);
    setPlaying(item);
  };
  const startFromBeginning = (item: PlayItem, groupId: string | null) => {
    // Wipe saved progress so the iframe URL won't include &start=
    setProgress((prev) => {
      const next = { ...prev };
      delete next[item.id];
      saveProgress(next);
      return next;
    });
    setPlayingGroupId(groupId);
    setPlaying(item);
  };

  // Next episode within the current series group (if any)
  const nextInGroup = useMemo(() => {
    if (!playing || !playingGroupId) return null;
    const g = seriesGroupItems.find((x) => x.id === playingGroupId);
    if (!g) return null;
    const idx = g.videos.findIndex((v) => v.id === playing.id);
    return idx >= 0 && idx < g.videos.length - 1 ? g.videos[idx + 1] : null;
  }, [playing, playingGroupId, seriesGroupItems]);

  const allItems: PlayItem[] = useMemo(
    () => [...filmesPlay, ...musicasPlay, ...louvoresPlay, ...seriesGroupItems.flatMap((g) => g.videos)],
    [filmesPlay, musicasPlay, louvoresPlay, seriesGroupItems]
  );

  // Suggestions shown inside the player so the user can choose what to
  // watch next — Netflix-style. Priority: next-in-series, then siblings
  // of the same series, then other items of the same category, then a
  // sample from the rest of the catalog. Deduped, capped at 8.
  const nextSuggestions = useMemo<PlayItem[]>(() => {
    if (!playing) return [];
    const out: PlayItem[] = [];
    const seen = new Set<string>([playing.id]);
    const push = (v?: PlayItem | null) => {
      if (v && !seen.has(v.id) && v.poster) { seen.add(v.id); out.push(v); }
    };
    if (nextInGroup) push(nextInGroup);
    if (playingGroupId) {
      const g = seriesGroupItems.find((x) => x.id === playingGroupId);
      g?.videos.forEach(push);
    }
    allItems.filter((v) => v.category === playing.category).forEach(push);
    allItems.forEach(push);
    return out.slice(0, 8);
  }, [playing, playingGroupId, nextInGroup, seriesGroupItems, allItems]);


  // IMPORTANT: only depend on `playing.id`, NOT on `progress`.
  // If we depend on progress, every progress write changes the embed URL
  // (start/t param) which forces the iframe/video to reload and restart
  // from the very beginning — exactly the bug the user reported.
  const playInfo = useMemo(() => {
    if (!playing) return null;
    if (!playing.src) return { kind: "iframe" as const, embedUrl: "", watchUrl: "", poster: playing.poster };
    const n = normalizeVideo(playing.src, true);
    // Read progress directly from storage at open time (snapshot).
    const stored = loadProgress()[playing.id];
    const start = resumeSeconds(stored);
    let url = n.embedUrl;
    if (start > 0 && n.kind !== "mp4") {
      const sep = url.includes("?") ? "&" : "?";
      url = n.kind === "youtube" ? `${url}&start=${start}` : `${url}${sep}t=${start}`;
    }
    return { ...n, embedUrl: url, startSeconds: start };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing?.id]);
  const playSrc = playInfo?.embedUrl ?? "";
  const initialStart = (playInfo as any)?.startSeconds ?? 0;

  const [playError, setPlayError] = useState(false);
  useEffect(() => { setPlayError(false); }, [playing?.id]);

  useEffect(() => {
    if (!playing) return;
    const currentId = playing.id;
    const frame = iframeRef.current;
    if (!frame || !playSrc) return;
    const origin = new URL(playSrc, window.location.href).origin;
    const youtube = playInfo?.kind === "youtube";
    let timer: ReturnType<typeof setTimeout>;
    const subscribe = () => {
      const win = frame.contentWindow;
      if (!win) return;
      if (youtube) {
        win.postMessage(JSON.stringify({event:"listening"}), origin);
        win.postMessage(JSON.stringify({event:"command",func:"addEventListener",args:["onStateChange"]}), origin);
        return;
      }
      ["timeupdate", "ended", "play", "ready"].forEach((evt) => {
        win.postMessage(JSON.stringify({ method: "addEventListener", value: evt }), origin);
      });
    };
    const onLoad = () => { clearTimeout(timer); timer = setTimeout(subscribe, 500); };
    frame.addEventListener("load", onLoad);
    onLoad();
    let observedTime = 0, observedDuration = 0;
    const onMsg = (e: MessageEvent) => {
      if (e.source !== frame.contentWindow || e.origin !== origin) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (!data) return;
        if (youtube && ((data.event === "onStateChange" && data.info === 0) || (data.event === "infoDelivery" && data.info?.playerState === 0))) awardVideoOnce(currentId, playing.category, playing.title);
        if (youtube && data.event === "infoDelivery") {
          if (Number.isFinite(data.info?.currentTime)) observedTime = data.info.currentTime;
          if (Number.isFinite(data.info?.duration)) observedDuration = data.info.duration;
          writeProgress(currentId, observedTime, observedDuration);
        }
        if (data.event === "timeupdate" && (data.value || data.data)) {
          const values = data.value || data.data;
          const t = Number(values.seconds);
          const d = Number(values.duration);
          if (!isNaN(t) && !isNaN(d) && d > 0) {
            writeProgress(currentId, t, d);

          }
        }
        if (data.event === "ready" && initialStart > 0 && !youtube) frame.contentWindow?.postMessage(JSON.stringify({method:"setCurrentTime",value:initialStart}), origin);
        if (data.event === "ended") awardVideoOnce(currentId, playing.category, playing.title);


      } catch {}
    };
    window.addEventListener("message", onMsg);
    return () => {
      window.removeEventListener("message", onMsg);
      clearTimeout(timer);
      frame.removeEventListener("load", onLoad);
    };
  }, [playing]);

  const continueItems = useMemo(() => {
    return Object.entries(progress)
      .filter(([id, p]) => getWatchStatus(p, `video:${id}`).pct > 0)
      .sort((a, b) => b[1].updated - a[1].updated)
      .map(([id]) => allItems.find((x) => x.id === id))
      .filter((x): x is PlayItem => !!x);
  }, [progress, allItems]);

  // Hero rotates through a curated spotlight (filmes + first ep of each series)
  // to mimic Netflix's "Em destaque" carousel. Auto-advances every 7s with a
  // soft crossfade so users always see new content even without interaction.
  const heroPool = useMemo<PlayItem[]>(() => {
    const seriesFirsts = seriesGroupItems
      .map((g) => g.videos[0])
      .filter((v): v is PlayItem => !!v && !!v.poster);
    const pool = [...filmesPlay, ...seriesFirsts, ...louvoresPlay, ...musicasPlay]
      .filter((p) => !!p.poster);
    return pool.length ? pool : [filmesPlay[0]].filter(Boolean) as PlayItem[];
  }, [filmesPlay, seriesGroupItems, louvoresPlay, musicasPlay]);
  const [heroIdx, setHeroIdx] = useState(0);
  useEffect(() => {
    if (playing || heroPool.length < 2) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") setHeroIdx((i) => (i + 1) % heroPool.length);
    }, 10000);
    return () => window.clearInterval(id);
  }, [heroPool.length, playing, heroIdx]);
  const hero = heroPool[heroIdx % Math.max(1, heroPool.length)] ?? filmesPlay[0] ?? louvoresPlay[0] ?? musicasPlay[0];

  const [previewVisible, setPreviewVisible] = useState(() => document.visibilityState === "visible");
  useEffect(() => {
    const update = () => setPreviewVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const preview = hero?.src ? normalizeVideo(hero.src, false) : null;
  // Only native media and known providers with explicit muted autoplay.
  const previewUrl = useMemo(() => {
    if (!preview || !["youtube", "vimeo", "bunny"].includes(preview.kind)) return null;
    try {
      const url = new URL(preview.embedUrl);
      if (url.protocol !== "https:") return null;
      if (preview.kind === "bunny" && url.hostname !== "iframe.mediadelivery.net") return null;
      url.searchParams.set("autoplay", preview.kind === "bunny" ? "true" : "1");
      url.searchParams.set(preview.kind === "youtube" ? "mute" : "muted", preview.kind === "bunny" ? "true" : "1");
      url.searchParams.set("controls", preview.kind === "bunny" ? "false" : "0");
      if (preview.kind === "vimeo") url.searchParams.set("background", "1");
      return url.toString();
    } catch { return null; }
  }, [preview?.kind, preview?.embedUrl]);

  // Descrição curta por categoria — fallback quando não há sinopse específica.
  const heroDescription = useMemo(() => {
    if (!hero) return "";
    const byCategory: Record<string, string> = {
      Filme: "Um filme bíblico especial para toda a família — mergulhe nesta história e fortaleça a sua fé.",
      Série: "Uma série em capítulos com aventuras bíblicas que ensinam valores eternos. Assista episódio por episódio!",
      Música: "Música cristã para louvar, adorar e alegrar o coração de crianças e adultos.",
      Louvor: "Um louvor inspirador para elevar a sua fé e adorar a Deus em família.",
    };
    return byCategory[hero.category] ?? "Histórias bíblicas, filmes e músicas para inspirar e fortalecer a sua fé.";
  }, [hero]);

  const genesisItems: PlayItem[] = useMemo(
    () =>
      cfg.filmes
        .filter(isOn)
        .filter((v) => (v.section || "").toLowerCase() === "gênesis" || (v.section || "").toLowerCase() === "genesis")
        .map((v) => toPlay(v, "Gênesis")),
    [cfg]
  );
  const jesusItems: PlayItem[] = useMemo(
    () =>
      cfg.filmes
        .filter(isOn)
        .filter((v) => {
          const s = (v.section || "").toLowerCase();
          return s === "jesus" || s === "novo testamento";
        })
        .map((v) => toPlay(v, "Jesus")),
    [cfg]
  );


  return (

    <div className="lemos-media-page min-h-screen bg-black text-white">
      <style>{`html:has(.lemos-media-page), body:has(.lemos-media-page) { scrollbar-width: none; } html:has(.lemos-media-page)::-webkit-scrollbar, body:has(.lemos-media-page)::-webkit-scrollbar { display: none; width: 0; }`}</style>
      <PageHeader title="Histórias Bíblicas" subtitle="Gênesis, Séries e Jesus" />

      {/* Hero — estilo Netflix: prévia em tela cheia do destaque, descrição à esquerda sobreposta */}
      <section className="relative w-full overflow-hidden bg-black">
        <div className="relative w-full h-[52dvh] min-h-[300px] sm:h-[58dvh] sm:min-h-[340px]">
          {/* Prévia em vídeo ocupando todo o espaço do destaque */}
          {hero?.poster ? (
            <img loading="eager" decoding="async" key={`hero-img-${hero.id}`} src={hero.poster} alt={hero.title} className="absolute inset-0 block w-full h-full object-cover object-center lemos-scenery" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-black" />
          )}

          {previewVisible && !playing && !openGroup && !adminOpen && !resumePrompt && preview && (
            preview.kind === "mp4" ? (
              <video key={hero?.id + preview.embedUrl} src={preview.embedUrl} poster={hero?.poster} autoPlay muted playsInline loop preload="metadata" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover pointer-events-none" onError={e => { e.currentTarget.style.visibility = "hidden"; }} />
            ) : previewUrl ? (
              <iframe key={hero?.id + previewUrl} src={previewUrl} title="Prévia silenciosa do destaque" tabIndex={-1} aria-hidden="true" allow="autoplay; encrypted-media" className="absolute inset-0 h-full w-full border-0 pointer-events-none" />
            ) : null
          )}

          {/* Gradientes overlay estilo Netflix (esquerda + base) */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/20 pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent pointer-events-none" />

          {/* Texto à esquerda */}
          <div className="absolute inset-0 flex items-center">
            <div className="w-full max-w-6xl mx-auto px-4 sm:px-12">
              <div key={`hero-text-${hero?.id}`} className="animate-fade-in max-w-xl">
                <p className="uppercase tracking-widest text-xs sm:text-sm text-amber-300 font-bold mb-2">
                  ✨ Em destaque · {hero?.category}
                </p>
                <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-extrabold drop-shadow-2xl mb-3 leading-tight text-white">
                  {hero?.title}
                </h2>
                <p className="text-zinc-200 text-sm sm:text-base mb-3 leading-relaxed drop-shadow-lg">
                  {heroDescription}
                </p>
                {heroPool.length > 1 && (
                  <div className="flex gap-1.5 mt-3">
                    {heroPool.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setHeroIdx(i)}
                        className={`h-1.5 rounded-full transition-all ${i === heroIdx % heroPool.length ? "w-8 bg-white" : "w-2 bg-white/30 hover:bg-white/60"}`}
                        aria-label={`Destaque ${i + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="relative z-10 pb-16 pt-3">

        <div id="genesis">
          <Row title="Gênesis" items={genesisItems} onPlay={(item) => requestPlay(item)} progress={progress} />
        </div>
        <div id="series"><Row
          title="Séries"
          items={seriesGroupItems.map((g) => ({ id: g.id, title: g.title, src: "", poster: g.poster, category: "Série" }))}
          onPlay={(item) => {
            const g = seriesGroupItems.find((x) => x.id === item.id);
            if (g) setOpenGroup(g);
          }}
          progress={progress}
        />
        </div>
        <div id="jesus">
          <Row title="Jesus" items={jesusItems} onPlay={(item) => requestPlay(item)} progress={progress} />
        </div>


      </div>



      {openGroup && (
        <div className="fixed inset-0 z-40 bg-black/85 backdrop-blur flex items-center justify-center p-4" onClick={() => setOpenGroup(null)}>
          <div className="bg-zinc-900 rounded-xl max-w-3xl w-full max-h-[calc(100dvh-100px)] overflow-y-auto p-4 sm:p-6 relative" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setOpenGroup(null)} className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center" title="Fechar">
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-4 mb-5">
              {openGroup.poster && <img loading="lazy" decoding="async" src={openGroup.poster} alt={openGroup.title} style={{ aspectRatio: coverRatio(openGroup.title) }} className="w-20 rounded-lg object-contain" />}
              <div>
                <h3 className="text-2xl font-extrabold text-white">{openGroup.title}</h3>
                <p className="text-zinc-400 text-sm">{openGroup.videos.length} episódios</p>
              </div>
            </div>
            <div>

            {(() => {
              // Group videos by optional "section" to render sub-folders
              const sectionsMap = new Map<string, typeof openGroup.videos>();
              openGroup.videos.forEach((v) => {
                const key = (v as any).section || "";
                if (!sectionsMap.has(key)) sectionsMap.set(key, [] as any);
                sectionsMap.get(key)!.push(v);
              });
              const sectionEntries = Array.from(sectionsMap.entries());
              return sectionEntries.map(([sectionName, vids]) => (
                <div key={sectionName || "_root"} className="mb-5">
                  {sectionName && (
                    <h4 className="text-amber-300 font-display font-extrabold text-sm uppercase tracking-wide mb-2 flex items-center gap-2">
                      📁 <span>{sectionName}</span>
                      <span className="text-zinc-500 text-xs font-normal">({vids.length})</span>
                    </h4>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {vids.map((v, idx) => {
                      const p = progress[v.id];
                      const { pct, completed, started } = getWatchStatus(p, `video:${v.id}`);
                      const next = vids[idx + 1];
                      return (
                        <button key={v.id} style={{ aspectRatio: coverRatio(v.title) }} onClick={() => { const gid = openGroup.id; setOpenGroup(null); requestPlay(v, gid); }} className="relative self-start rounded-lg overflow-hidden bg-zinc-800 hover:ring-2 hover:ring-white transition">
                          {v.poster ? <img loading="lazy" decoding="async" src={v.poster} alt={v.title} className={`absolute inset-0 block w-full h-full object-center ${coverRatio(v.title) === "2 / 3" ? "object-cover" : "object-contain"} ${started ? "grayscale" : ""}`} /> : <div className="absolute inset-0 bg-gradient-to-br from-zinc-700 to-zinc-900 flex items-center justify-center"><Play className="w-10 h-10 text-white/40" /></div>}
                          
                          {next && (
                            <span title={`Em seguida: ${next.title}`} className="absolute top-1 left-1 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-600/95 text-white text-[10px] font-bold shadow-lg">
                              <SkipForward className="w-3 h-3" />
                              <span>Próximo</span>
                            </span>
                          )}
                          <div className={`absolute inset-x-0 ${started ? "bottom-8" : "bottom-0"} bg-gradient-to-t from-black/90 to-transparent p-2`}>
                            <p className="text-white text-xs font-bold text-left line-clamp-2">{v.title}</p>
                          </div>
                          <VideoWatchStatus pct={pct} completed={completed} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ));
            })()}

            </div>
          </div>
        </div>
      )}

      {playing && (
        <div
          ref={playerContainerRef}
          className="fixed inset-0 z-[10000] bg-black flex flex-col"
        >
          

          {/* Video stage — leaves room for the suggestions strip below */}
          <div className="relative flex-1 min-h-0 bg-black flex items-center justify-center">
            {(playInfo?.kind === "mp4" || playSrc) && (
              <div className="absolute inset-0 w-full h-full bg-black">
                {playInfo?.kind === "mp4" ? (
                  <video
                    key={playing.id}
                    src={playSrc}
                    className="w-full h-full bg-black object-cover"
                    controls
                    controlsList="nodownload noremoteplayback noplaybackrate"
                    disablePictureInPicture
                    onContextMenu={(e) => e.preventDefault()}
                    autoPlay
                    playsInline
                    preload="metadata"
                    onLoadedMetadata={(e) => {
                      if (initialStart > 0 && initialStart < e.currentTarget.duration) {
                        e.currentTarget.currentTime = initialStart;
                      }
                    }}
                    onError={() => setPlayError(true)}
                    onTimeUpdate={(e) => {
                      const v = e.currentTarget;
                      if (v.duration > 0) {
                        // Para de gravar progresso no finalzinho: evita
                        // gravações/re-renders enquanto o vídeo encerra.
                        if (v.currentTime < v.duration) {
                          writeProgress(playing.id, v.currentTime, v.duration);
                        }
                      }
                    }}
                    onPause={(e) => writeProgress(playing.id, e.currentTarget.currentTime, e.currentTarget.duration)}
                    onSeeked={(e) => writeProgress(playing.id, e.currentTarget.currentTime, e.currentTarget.duration)}
                    onEnded={() => awardVideoOnce(playing.id, playing.category, playing.title)}

                  />
                ) : playSrc ? (
                  <iframe
                    ref={iframeRef}
                    src={playSrc}
                    className="w-full h-full border-0"
                    allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                    allowFullScreen
                    title={playing.title}
                    onLoad={() => setPlayError(false)}
                    onError={() => setPlayError(true)}
                  />
                ) : null}
              </div>
            )}

            <VideoActionsColumn videoId={`lemosplay:${playing.id}`} title={playing.title} src={playing.src} onClose={()=>{setProgress(loadProgress());setPlaying(null)}} />
            
            {nextInGroup && (
              <button
                onClick={() => requestPlay(nextInGroup, playingGroupId)}
                className="absolute right-4 bottom-6 z-20 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white text-sm font-bold shadow-2xl ring-2 ring-white/30 transition"
                title={`Próximo: ${nextInGroup.title}`}
              >
                <SkipForward className="w-4 h-4" />
                <span className="hidden sm:inline">Próximo: {nextInGroup.title}</span>
                <span className="sm:hidden">Próximo</span>
              </button>
            )}
            {(playError || !playSrc) && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/85 backdrop-blur p-6">
                <div className="max-w-md w-full bg-zinc-900 border border-zinc-700 rounded-xl p-6 text-center text-white shadow-2xl">
                  <h3 className="text-xl font-extrabold mb-2">{playSrc ? "Vídeo indisponível" : "Vídeo em atualização"}</h3>
                  <p className="text-sm text-zinc-300 mb-5">
                    {playSrc ? "Este link não carregou. O servidor de vídeo pode estar offline ou bloqueando este domínio." : "O link antigo deste vídeo estava quebrado e foi removido para não exibir erro 404."}
                    {isAdmin && " Como admin, você pode substituir o link em ⚙️ Configurar → Lemos Play (cole o link do YouTube, Vimeo ou um arquivo MP4)."}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2 justify-center">
                    {playSrc && (
                      <a href={playInfo?.watchUrl || playing.src} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-white text-black font-bold hover:bg-white/85">
                        Abrir em nova aba
                      </a>
                    )}
                    {isAdmin && (
                      <button onClick={() => { setPlaying(null); setAdminOpen(true); }} className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-red-600 text-white font-bold hover:bg-red-700">
                        Corrigir link
                      </button>
                    )}
                    <button onClick={() => setPlaying(null)} className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-zinc-800 text-white font-bold hover:bg-zinc-700">
                      Fechar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sugestões abaixo do player removidas a pedido do usuário. */}
        </div>
      )}


      {resumePrompt && (
        <div className="fixed inset-0 z-[60] bg-black/85 backdrop-blur flex items-center justify-center p-4" onClick={() => setResumePrompt(null)}>
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-md w-full max-h-[calc(100dvh-32px)] overflow-y-auto p-4 sm:p-6 text-center text-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-extrabold mb-2 line-clamp-2">{resumePrompt.item.title}</h3>
            <p className="text-sm text-zinc-300 mb-5">
              Você parou em <span className="font-bold text-white">{Math.floor(resumePrompt.seconds / 60)}:{String(resumePrompt.seconds % 60).padStart(2, "0")}</span>. Continuar de onde parou ou rever desde o início?
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button
                onClick={() => { const r = resumePrompt; setResumePrompt(null); setPlayingGroupId(r.groupId); setPlaying(r.item); }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-red-600 text-white font-bold hover:bg-red-500"
              >
                <Play className="w-4 h-4 fill-white" /> Continuar
              </button>
              <button
                onClick={() => { const r = resumePrompt; setResumePrompt(null); startFromBeginning(r.item, r.groupId); }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white text-black font-bold hover:bg-white/85"
              >
                <RotateCcw className="w-4 h-4" /> Rever do início
              </button>
              <button onClick={() => setResumePrompt(null)} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-zinc-800 text-white font-bold hover:bg-zinc-700">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <LemosPlayAdminPanel open={adminOpen} onClose={() => setAdminOpen(false)} />
    </div>
  );
}
