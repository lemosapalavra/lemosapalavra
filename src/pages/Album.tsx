import pacote1 from "@/assets/pacotinhos/pacote-1.webp";
import albumBackground from "@/assets/album-background-optimized.webp";
const albumVolume1 = "/images/album-vol-1.webp";
const albumVolume2 = "/images/album-vol-2.webp";
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "@/components/PageHeader";

import { ArrowLeft, ChevronLeft, Repeat, X, Trophy } from "lucide-react";
import StickerPackAnimation, { StickerResult } from "@/components/StickerPackAnimation";
import AlbumCompletion, { getEarnedMedals, isAlbumComplete } from "@/components/AlbumCompletion";
import AramaicBackdrop from "@/components/AramaicBackdrop";
import { categories, allStickers, rarityBorder, rarityLabel, type Rarity, type Sticker } from "@/data/stickers";
import { useCoins, ensureInitialCoins } from "@/hooks/useCoins";
import maozinha from "@/assets/maozinha.png.asset.json";
import { toast } from "sonner";

import iconUsuario from "@/assets/icon-usuario.png";

import { useAlbumRecovery, readOwned, writeOwned, type Owned } from "@/hooks/useAlbumRecovery";
const PACK_COST = 3;



function dailySeed(): number {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
function seededRand(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}
function shuffleDaily<T>(arr: T[], salt: number): T[] {
  const seed = dailySeed() + salt;
  return [...arr].map((v, i) => ({ v, k: seededRand(seed + i * 13) })).sort((a, b) => a.k - b.k).map((x) => x.v);
}
function pickRandom<T>(arr: T[], fallback?: T[]): T | undefined {
  const src = arr.length ? arr : (fallback || []);
  if (!src.length) return undefined;
  return src[Math.floor(Math.random() * src.length)];
}

function buildPack(): { sticker: Sticker; rarity: Rarity }[] {
  const reliquias = shuffleDaily(allStickers.filter((s) => s.rarity === "reliquia"), 1);
  const raras = shuffleDaily(allStickers.filter((s) => s.rarity === "rara"), 2);
  const normais = shuffleDaily(allStickers.filter((s) => s.rarity === "normal"), 3);
  const result: { sticker: Sticker; rarity: Rarity }[] = [];
  // 1 "especial": rara OR (eventualmente) relíquia (~25% de chance)
  const especialIsReliquia = Math.random() < 0.25;
  const especial = especialIsReliquia
    ? (pickRandom(reliquias, raras) ?? pickRandom(raras, normais))
    : (pickRandom(raras, reliquias) ?? pickRandom(reliquias, normais));
  if (especial) {
    const rarity: Rarity = especialIsReliquia && reliquias.length ? "reliquia" : "rara";
    result.push({ sticker: especial, rarity });
  }
  // 4 normais — pacote completo com 5 figurinhas (1 especial + 4 normais)
  for (let i = 0; i < 4; i++) {
    const n = pickRandom(normais, allStickers);
    if (n) result.push({ sticker: n, rarity: "normal" });
  }
  return result;
}

type View = "cover" | "pages" | "trade";

type BookPage =
  | { kind: "category"; cat: typeof categories[number]; stickers: Sticker[]; bg?: string; pageInCat: 1 | 2 }
  | { kind: "map" }
  | { kind: "backcover" }
  | { kind: "blank" };


export default function Album() {
  const navigate = useNavigate();
  const { coins, spendCoins } = useCoins();
  const [view, setView] = useState<View>("pages");
  const [packResult, setPackResult] = useState<StickerResult[] | null>(null);
  const { ready: albumReady, recovery, error: recoveryError } = useAlbumRecovery();
  const [owned, setOwned] = useState<Owned>({});
  useEffect(() => {
    setOwned(albumReady ? readOwned(recovery) : {});
  }, [albumReady, recovery]);
  useEffect(() => {
    if (!albumReady) return;
    const sync = () => setOwned(readOwned(recovery));
    window.addEventListener("storage", sync);
    window.addEventListener("lemos:album", sync);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener("lemos:album", sync); };
  }, [albumReady, recovery]);
  const [selected, setSelected] = useState<Sticker | null>(null);
  const [showCompletion, setShowCompletion] = useState(false);

  useEffect(() => { ensureInitialCoins(); }, []);
  // (Removido) preload de backgrounds de categoria — os fundos não são renderizados
  // e a pré-carga baixava ~14 imagens à toa, atrasando a abertura do álbum.


  const validIds = useMemo(() => new Set(allStickers.map((s) => s.id)), []);
  const totalOwned = useMemo(
    () => Object.keys(owned).filter((k) => owned[+k] > 0 && validIds.has(+k)).length, [owned, validIds]
  );
  const earnedMedals = useMemo(() => getEarnedMedals(totalOwned, allStickers.length), [totalOwned]);

  // Auto-open completion modal first time the album hits 100%
  useEffect(() => {
    if (isAlbumComplete(totalOwned, allStickers.length)) {
      const seen = localStorage.getItem("lemos_album_v1_completion_seen");
      if (!seen) {
        localStorage.setItem("lemos_album_v1_completion_seen", "1");
        setShowCompletion(true);
      }
    }
  }, [totalOwned]);

  const repeats = useMemo(() => Object.entries(owned).filter(([, c]) => (c || 0) > 1).map(([id, c]) => {
    const s = allStickers.find((x) => x.id === +id)!;
    return { sticker: s, count: c - 1 };
  }).filter((x) => x.sticker), [owned]);

  const missing = useMemo(() => allStickers.filter((s) => !owned[s.id]), [owned]);

  // One page per category, with cumulative global startIndex for numbering.
  // A final "backcover" page summarises the album.
  const pages = useMemo<(BookPage & { startIndex: number })[]>(() => {
    // Todas as figurinhas em sequência, sempre 6 por página (3 colunas x 2
    // linhas). As categorias continuam identificando cada página pela
    // categoria da primeira figurinha dela.
    const flat: { sticker: Sticker; cat: typeof categories[number] }[] = [];
    categories.forEach((cat) => cat.stickers.forEach((sticker) => flat.push({ sticker, cat })));

    const chunkSize = 6;
    const catPages: (BookPage & { startIndex: number })[] = [];
    let running = 0;
    for (let off = 0; off < flat.length; off += chunkSize) {
      const slice = flat.slice(off, off + chunkSize);
      const cat = slice[0].cat;
      catPages.push({
        kind: "category" as const,
        cat,
        stickers: slice.map((s) => s.sticker),
        bg: undefined,
        pageInCat: (catPages.filter((p) => p.kind === "category" && (p as any).cat === cat).length === 0 ? 1 : 2) as 1 | 2,
        startIndex: running,
      });
      running += slice.length;
    }
    return [...catPages, { kind: "backcover" as const, startIndex: running }];
  }, []);


  const [pageIdx, setPageIdx] = useState(0);
  useEffect(() => {
    const back = (event: Event) => {
      if (selected) { event.preventDefault(); setSelected(null); }
      else if (packResult) { event.preventDefault(); setPackResult(null); }
      else if (showCompletion) { event.preventDefault(); setShowCompletion(false); }
      else if (view === "trade") { event.preventDefault(); setView("pages"); }
      else if (view === "cover" && isAlbumComplete(totalOwned, allStickers.length)) { event.preventDefault(); setView("pages"); }
    };
    window.addEventListener("lemos:back", back);
    return () => window.removeEventListener("lemos:back", back);
  }, [selected, packResult, showCompletion, view, owned]);
  const totalPages = pages.length;
  // Direção da virada de página ("next" | "prev") para animar a folha girando.
  const [flip, setFlip] = useState<"next" | "prev" | null>(null);

  const goNext = useCallback(() => {
    setFlip("next");
    setPageIdx((i) => Math.min(i + 1, pages.length - 1));
    setTimeout(() => setFlip(null), 620);
  }, [pages.length]);

  const goPrev = useCallback(() => {
    setFlip("prev");
    setPageIdx((i) => Math.max(i - 1, 0));
    setTimeout(() => setFlip(null), 620);
  }, []);

  // Falas contextuais da LIA dentro do álbum (nunca repetidas).
  useEffect(() => {
    const ctx = selected
      ? "album:sticker"
      : packResult
      ? "album:pack"
      : view === "cover"
      ? "album:cover"
      : view === "trade"
      ? "album:trade"
      : "album:pages";
    window.dispatchEvent(new CustomEvent("lemos:lia-context", { detail: ctx }));
  }, [view, selected, packResult]);

  useEffect(() => () => {
    window.dispatchEvent(new CustomEvent("lemos:lia-context", { detail: null }));
  }, []);


  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0]; touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) goNext(); else goPrev(); }
    touchStart.current = null;
  };

  const packOpening = useRef(false);
  useEffect(() => { if (!packResult) packOpening.current = false; }, [packResult]);
  const buyPack = useCallback(() => {
    if (!albumReady || packOpening.current) return;
    packOpening.current = true;
    if (!spendCoins(PACK_COST)) { packOpening.current = false; return; }
    const pack = buildPack();
    const next = { ...readOwned(recovery) };
    // build a global number index (1-based) across all stickers in order
    const numberOf: Record<number, number> = {};
    allStickers.forEach((s, idx) => { numberOf[s.id] = idx + 1; });
    const results: StickerResult[] = pack.map(({ sticker, rarity }) => {
      const isRepeat = (next[sticker.id] || 0) > 0;
      next[sticker.id] = (next[sticker.id] || 0) + 1;
      return {
        index: sticker.id,
        number: numberOf[sticker.id],
        name: sticker.name,
        emoji: sticker.emoji,
        image: sticker.image,
        rarity,
        isRepeat,
      };
    });
    writeOwned(recovery, next); setOwned(next); setPackResult(results);
  }, [spendCoins, albumReady, recovery]);

  if (!albumReady) return <div className="fixed inset-0 z-40 grid place-content-center bg-amber-50 text-center p-6 text-amber-900">
    {recoveryError ? "Não foi possível consultar seu álbum. Reabra a página para tentar novamente." : "Carregando seu álbum..."}
    <button className="mt-4 underline" onClick={() => navigate("/")}>Voltar ao início</button>
  </div>;

  // ============= COVER (fullscreen) =============
  if (view === "cover") {
    const completed = isAlbumComplete(totalOwned, allStickers.length);
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `linear-gradient(rgba(255,255,255,calc(1 - var(--lemos-scenery-opacity))), rgba(255,255,255,calc(1 - var(--lemos-scenery-opacity)))), url("${albumBackground}")` }}
      >
        <PageHeader title="Álbum" />
        {/* Volumes orbitam o centro da tela. */}
        <div className="absolute inset-0 pointer-events-none album-orbit-field">
          <style>{`
            .album-orbit-field { --album-radius: max(48px, min(32vw, calc((100dvh - 260px) / 2), 210px)); }
            .album-orbit-field .album-orbit { left:var(--lemos-orbit-center-x); top:var(--lemos-orbit-center-y); animation: albumRevolve 90s linear infinite; transform-origin:center; }
            .album-orbit-field .album-orbit-second { animation-delay:-45s; }
            @keyframes albumRevolve { from { transform:translate(-50%,-50%) rotate(0deg) translateX(var(--album-radius)) rotate(0deg); } to { transform:translate(-50%,-50%) rotate(360deg) translateX(var(--album-radius)) rotate(-360deg); } }
            .album-orbit-field:has(.album-orbit:hover) .album-orbit, .album-orbit-field:focus-within .album-orbit { animation-play-state:paused; }
            @media(prefers-reduced-motion:reduce) { .album-orbit-field .album-orbit { animation-play-state:paused; } }
          `}</style>
          <button
            type="button"
            onClick={() => { setPageIdx(0); setView("pages"); }}
            aria-label="Abrir álbum Volume 1"
            className="lemos-unified-orbit-button pointer-events-auto absolute album-orbit w-[clamp(108px,36vw,185px)] aspect-square rounded-full transition-all duration-200 hover:scale-110 hover:brightness-125 active:scale-95 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-300 z-10"
          >
            <img src={albumVolume1} alt="Álbum Heróis da Fé — Volume 1" className="lemos-unified-orbit-image w-full h-full rounded-full object-contain" />

          </button>
          <button
            type="button"
            onClick={() => toast("Volume 2 em preparação. Ainda não disponível.", { duration: 5500 })}
            aria-label="Volume 2 em preparação, indisponível" aria-disabled="true"
            className="lemos-unified-orbit-button pointer-events-auto absolute album-orbit album-orbit-second w-[clamp(108px,36vw,185px)] aspect-square rounded-full transition-all duration-200 hover:scale-110 active:scale-95 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-300 z-10"
          >
            <img src={albumVolume2} alt="Álbum Heróis da Fé — Volume 2" className="lemos-unified-orbit-image lemos-orbit-unavailable w-full h-full rounded-full object-contain grayscale" />

          </button>
          {completed && <div role="status" className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-3 sm:top-4 w-[min(70vw,360px)] px-2 py-2 text-center motion-safe:animate-pulse">
            <p className="text-lg sm:text-2xl font-extrabold text-emerald-900 [text-shadow:0_1px_3px_white,0_0_10px_#ffd700]">🏆 Volume 1 concluído!</p>
            <p className="text-xs sm:text-sm font-bold text-amber-900">Volume 2 em preparação.</p>
            {!!recovery?.reserved && <p className="text-sm font-extrabold text-amber-900">{recovery.reserved} figurinhas reservadas para o Volume 2</p>}
          </div>}
        </div>
      </div>
    );
  }


  // ============= TRADE =============
  if (view === "trade") {
    return (
      <TradePanel
        owned={owned}
        repeats={repeats}
        missing={missing}
        onBack={() => setView("pages")}
        onHome={() => navigate("/")}
        coins={coins}
        onTrade={(give, get) => {
          if (!albumReady) return;
          const next = { ...readOwned(recovery) };
          next[give.id] = Math.max(0, (next[give.id] || 0) - 1);
          next[get.id] = (next[get.id] || 0) + 1;
          writeOwned(recovery, next);
          setOwned(next);
        }}
      />
    );
  }

  // ============= BOOK (single page per category) =============
  const currentPage = pages[pageIdx];
  const currentCatName = currentPage?.kind === "category" ? currentPage.cat.name : "";

  return (
    <div className="fixed inset-x-0 top-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-40 flex flex-col bg-amber-50 overflow-y-auto">

      {/* O cabeçalho global já mostra navegação e usuário. Evita duplicação e sobreposição. */}

      {/* Floating icon-only toolbar (no brown bar) */}
      <div className="flex items-center justify-between gap-2 px-3 pt-[72px] sm:pt-[84px] pb-1 z-10 shrink-0">
        <div className="text-center min-w-0 px-2 bg-transparent">
          <div className="text-[10px] uppercase tracking-wider font-bold text-amber-900/70 leading-tight">Figurinhas Coletadas</div>
          <div className="text-sm font-display font-extrabold text-amber-900 tabular-nums">{totalOwned} / {allStickers.length}</div>
          {currentPage?.kind === "category" && (
            <div className="md:hidden text-[10px] font-bold text-amber-800 tabular-nums">
              {currentPage.cat.icon} {currentPage.cat.stickers.filter((s) => (owned[s.id] || 0) > 0).length}/{currentPage.cat.stickers.length} nesta categoria
            </div>
          )}
        </div>


        <div className="flex items-center gap-1.5">
          {isAlbumComplete(totalOwned, allStickers.length) && <button type="button" onClick={() => setView("cover")} className="rounded-full bg-amber-900 px-3 py-2 text-xs font-bold text-white">Volumes 1 e 2</button>}
          <button onClick={() => setShowCompletion(true)}
            aria-label="Conquistas" title="Conquistas"
            className="relative w-11 h-11 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 hover:brightness-110 shadow-lg flex items-center justify-center text-white transition">
            <Trophy className="w-5 h-5" />
            {earnedMedals.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                {earnedMedals.length}
              </span>
            )}
          </button>
          <button onClick={() => setView("trade")}
            aria-label="Sala de Troca de figurinhas" title="Sala de Troca de figurinhas"
            className="relative flex items-center gap-1.5 pl-2 pr-3 h-11 rounded-full bg-emerald-500 hover:bg-emerald-600 shadow-lg text-white transition mt-2">
            <Repeat className="w-5 h-5" />
            <span className="font-display font-bold text-[10px] leading-tight text-left max-w-[86px]">
              Sala de Troca de figurinhas
            </span>
            <img
              src={maozinha.url}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 w-10 h-10 rotate-[110deg] drop-shadow animate-[maoPulse_1.2s_ease-in-out_infinite]"
            />
            <style>{`@keyframes maoPulse{0%,100%{transform:translate(-50%,0) rotate(110deg) scale(1)}50%{transform:translate(-50%,6px) rotate(110deg) scale(1.15)}}`}</style>
          </button>
        </div>
      </div>

      {/* Título da seção em texto nítido, sem faixas ilustradas ou logomarca. */}
      <div className="text-center px-3 py-1 sm:py-2 flex items-center justify-center shrink-0">
        <h2 key={currentCatName}
          className="font-display font-black text-xl sm:text-3xl md:text-4xl leading-tight tracking-wide text-amber-950 drop-shadow-sm animate-[chapterPulse_2.2s_ease-in-out_infinite]">
          {currentPage?.kind === "category" ? currentCatName : "Resumo do Álbum"}
        </h2>
      </div>

      <style>{`
        @keyframes chapterPulse {
          0%,100% { transform: scale(1); text-shadow: 0 4px 12px rgba(180,90,0,0.3); }
          50% { transform: scale(1.04); text-shadow: 0 8px 20px rgba(180,90,0,0.5); }
        }
        @keyframes leafNext {
          0%   { transform: rotateY(0deg); opacity: 1; }
          45%  { transform: rotateY(-88deg); opacity: 0.35; }
          55%  { transform: rotateY(88deg); opacity: 0.35; }
          100% { transform: rotateY(0deg); opacity: 1; }
        }
        @keyframes leafPrev {
          0%   { transform: rotateY(0deg); opacity: 1; }
          45%  { transform: rotateY(88deg); opacity: 0.35; }
          55%  { transform: rotateY(-88deg); opacity: 0.35; }
          100% { transform: rotateY(0deg); opacity: 1; }
        }
      `}</style>

      {/* Single page area + evolução do álbum ao lado */}
      <div
        className="flex-1 min-h-[220px] flex items-stretch justify-center gap-3 p-1 sm:p-2 overflow-hidden select-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{ perspective: "1600px" }}
      >
        <div className="relative w-full max-w-5xl flex items-stretch justify-center rounded-xl">
          <div
            className="relative flex-1 px-0.5 py-0.5 sm:px-2 sm:py-1"
            style={{
              transformStyle: "preserve-3d",
              animation: flip ? `${flip === "next" ? "leafNext" : "leafPrev"} 0.6s ease-in-out` : undefined,
            }}
          >
            <PageShell side="left">
              {renderPage(currentPage, owned, (s) => (owned[s.id] || 0) > 0 && setSelected(s))}

            </PageShell>
          </div>
        </div>
      </div>



      <div className="flex items-center justify-between px-2 sm:px-4 pb-2 pt-1 gap-2 shrink-0">
        <button onClick={goPrev} disabled={pageIdx === 0}
          className="bg-amber-900/90 disabled:opacity-30 text-white font-display font-bold px-4 py-2 rounded-full shadow flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" /> Anterior
        </button>
        <div className="text-center text-amber-950 font-display font-bold text-xs">
          <button onClick={buyPack} disabled={!albumReady || coins < PACK_COST || Boolean(packResult)}
            aria-label="Abrir pacotinho por 3 moedas"
            className="group flex flex-col items-center gap-1 disabled:opacity-50 hover:scale-105 transition-transform">
            <img src={pacote1} alt="Pacotinho de figurinhas Heróis da Fé"
              className="h-16 w-16 sm:h-20 sm:w-20 object-contain drop-shadow-xl" loading="lazy" />
            <span className="text-amber-950 text-xs sm:text-sm font-bold text-center leading-snug">3 moedas cada</span>
          </button>
          <div className="mt-1 text-[10px] opacity-70">página {pageIdx + 1} de {totalPages}</div>
        </div>
        <button onClick={goNext} disabled={pageIdx >= pages.length - 1}
          className="bg-amber-900/90 disabled:opacity-30 text-white font-display font-bold px-4 py-2 rounded-full shadow flex items-center gap-1">
          Próxima <ChevronLeft className="w-4 h-4 rotate-180" />
        </button>
      </div>

      {packResult && (
        <StickerPackAnimation
          stickers={packResult}
          onClose={() => { setPackResult(null); setOwned(readOwned(recovery)); }}
        />
      )}

      {selected && <StickerDetailModal sticker={selected} owned={owned[selected.id] || 0} onClose={() => setSelected(null)} />}

      {showCompletion && (
        <AlbumCompletion
          totalOwned={totalOwned}
          reservedForVolume2={recovery?.reserved ?? 0}
          repeatCount={repeats.reduce((sum, r) => sum + r.count, 0)}
          total={allStickers.length}
          onClose={() => setShowCompletion(false)}
        />
      )}
    </div>
  );
}

/* A evolução do álbum aparece apenas na contracapa (Resumo do Álbum). */


function renderPage(p: (BookPage & { startIndex?: number }) | undefined, owned: Owned, onStickerClick: (s: Sticker) => void) {
  if (!p) return null;
  if (p.kind === "map") return <MapPage owned={owned} />;
  if (p.kind === "backcover") return <BackCoverPage owned={owned} />;
  if (p.kind === "blank") return <div className="w-full h-full" />;
  return <CategoryPage cat={p.cat} stickers={p.stickers} bg={p.bg} owned={owned} pageInCat={p.pageInCat} startIndex={p.startIndex ?? 0} onStickerClick={onStickerClick} />;
}



/* -------- Sticker Detail Modal — fullscreen image only -------- */
function StickerDetailModal({ sticker, owned, onClose }: { sticker: Sticker; owned: number; onClose: () => void }) {
  const stickerNumber = String(allStickers.findIndex((s) => s.id === sticker.id) + 1).padStart(3, "0");
  const category = categories.find((cat) => cat.stickers.some((s) => s.id === sticker.id));
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const gesture = useRef<{ dist: number; zoom: number } | null>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const clamp = (z: number) => Math.min(5, Math.max(1, +z.toFixed(2)));
  const zoomIn = () => setZoom((z) => clamp(z + 0.25));
  const zoomOut = () => setZoom((z) => { const n = clamp(z - 0.25); if (n === 1) setPan({ x: 0, y: 0 }); return n; });
  const zoomReset = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  const dist = (t: React.TouchList) =>
    Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

  const onTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (e.touches.length === 2) {
      gesture.current = { dist: dist(e.touches), zoom };
      drag.current = null;
    } else if (e.touches.length === 1 && zoom > 1) {
      drag.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, px: pan.x, py: pan.y };
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && gesture.current) {
      e.preventDefault();
      const ratio = dist(e.touches) / (gesture.current.dist || 1);
      setZoom(clamp(gesture.current.zoom * ratio));
    } else if (e.touches.length === 1 && drag.current) {
      e.preventDefault();
      setPan({
        x: drag.current.px + (e.touches[0].clientX - drag.current.x),
        y: drag.current.py + (e.touches[0].clientY - drag.current.y),
      });
    }
  };

  const onTouchEnd = () => {
    gesture.current = null;
    drag.current = null;
    if (zoom <= 1) setPan({ x: 0, y: 0 });
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (zoom <= 1) return;
    e.preventDefault();
    e.stopPropagation();
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
    const move = (ev: MouseEvent) => {
      if (!drag.current) return;
      setPan({ x: drag.current.px + (ev.clientX - drag.current.x), y: drag.current.py + (ev.clientY - drag.current.y) });
    };
    const up = () => {
      drag.current = null;
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  };

  const onWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    setZoom((z) => {
      const n = clamp(z + (e.deltaY < 0 ? 0.2 : -0.2));
      if (n === 1) setPan({ x: 0, y: 0 });
      return n;
    });
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/95 overflow-y-auto overscroll-contain flex items-start justify-center p-4 pb-28 animate-[pageInNext_0.32s_ease-out]"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        aria-label="Fechar"
        className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full w-11 h-11 flex items-center justify-center shadow-lg backdrop-blur-sm z-10"
      >
        <X className="w-6 h-6" />
      </button>
      <div className="relative w-full max-w-5xl my-auto grid lg:grid-cols-[minmax(0,1fr)_320px] gap-4 items-center" onClick={(e) => e.stopPropagation()}>
        {(() => {
          const frame =
            sticker.rarity === "reliquia"
              ? { ring: "bg-gradient-to-br from-fuchsia-400 via-yellow-300 to-emerald-400", inner: "from-purple-900/40 to-amber-900/40", glow: "shadow-[0_0_60px_rgba(250,204,21,0.55)]" }
              : sticker.rarity === "rara"
              ? { ring: "bg-gradient-to-br from-yellow-200 via-amber-400 to-yellow-600", inner: "from-amber-900/40 to-yellow-900/30", glow: "shadow-[0_0_50px_rgba(251,191,36,0.55)]" }
              : { ring: "bg-gradient-to-br from-slate-200 via-slate-400 to-slate-500", inner: "from-slate-800/40 to-slate-900/40", glow: "shadow-[0_0_30px_rgba(148,163,184,0.45)]" };
          return (
            <div className={`relative rounded-[32px] p-[6px] ${frame.ring} ${frame.glow}`}>
              <div
                className={`relative rounded-[26px] bg-gradient-to-br ${frame.inner} border border-white/10 p-4 backdrop-blur-sm flex items-center justify-center min-h-[42vh] sm:min-h-[52vh] overflow-hidden touch-none`}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                onWheel={onWheel}
              >
                {sticker.image ? (
                  <img loading="lazy" decoding="async"
                    src={sticker.image}
                    alt={sticker.name}
                    onClick={(e) => { e.stopPropagation(); zoomIn(); }}
                    onMouseDown={onMouseDown}
                    onDoubleClick={(e) => { e.stopPropagation(); zoomReset(); }}
                    draggable={false}
                    className={`max-w-full max-h-[52vh] sm:max-h-[64vh] object-contain drop-shadow-2xl select-none ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
                    style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transition: drag.current || gesture.current ? "none" : "transform 0.15s ease-out" }}
                  />
                ) : (
                  <div className="text-[200px]">{sticker.emoji}</div>
                )}
                {owned > 1 && (
                  <span className="absolute top-4 left-4 z-10 text-xs bg-red-500 text-white px-3 py-1 rounded-full font-bold shadow">×{owned}</span>
                )}
                {/* Zoom controls */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 border border-white/15 rounded-full px-2 py-1 backdrop-blur-sm">
                  <button onClick={(e) => { e.stopPropagation(); zoomOut(); }} className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold" aria-label="Diminuir zoom">−</button>
                  <span className="text-white text-xs font-bold w-10 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
                  <button onClick={(e) => { e.stopPropagation(); zoomIn(); }} className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold" aria-label="Aumentar zoom">+</button>
                  <button onClick={(e) => { e.stopPropagation(); zoomReset(); }} className="ml-1 h-8 px-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold" aria-label="Resetar zoom">Reset</button>
                </div>
              </div>
            </div>
          );
        })()}


        <aside className="rounded-[28px] border border-white/10 bg-white/10 backdrop-blur-md p-5 text-white shadow-2xl">
          <div className="flex items-center gap-2 mb-3">
            <span className={`px-3 py-1 rounded-full text-xs font-display font-extrabold uppercase ${rarityBorder(sticker.rarity)} border bg-white/10`}>
              {rarityLabel(sticker.rarity)}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-display font-extrabold bg-amber-400 text-amber-950">Nº {stickerNumber}</span>
          </div>

          <h3 className="font-display text-2xl font-extrabold leading-tight mb-2">{sticker.name}</h3>
          <div className="space-y-3 text-sm">
            <div className="rounded-2xl bg-black/20 border border-white/10 p-3">
              <p className="text-white/70 text-[11px] uppercase font-bold">Categoria</p>
              <p className="font-display font-bold text-base">{category?.icon} {category?.name || "Coleção"}</p>
            </div>
            <div className="rounded-2xl bg-black/20 border border-white/10 p-3">
              <p className="text-white/70 text-[11px] uppercase font-bold">Tipo da figurinha</p>
              <p className="font-display font-bold text-base">{rarityLabel(sticker.rarity)}</p>
            </div>
            <div className="rounded-2xl bg-black/20 border border-white/10 p-3">
              <p className="text-white/70 text-[11px] uppercase font-bold">Referência</p>
              <p className="font-body leading-relaxed">{sticker.reference || "Figurinha especial do álbum Heróis da Fé."}</p>
              {(() => {
                const ref = sticker.reference || "";
                // Parse "Gênesis 1:1-3" → book="Gênesis", chapter=1
                const m = ref.match(/^\s*([1-3]?\s?[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)?)\s+(\d+)/);
                if (!m) return null;
                const book = m[1].trim();
                const chapter = m[2];
                const url = `/biblia?book=${encodeURIComponent(book)}&chapter=${chapter}`;
                return (
                  <a
                    href={url}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-extrabold text-xs px-3 py-1.5 shadow"
                    title={`Abrir ${book} ${chapter} na Bíblia`}
                  >
                    📖 Ler na Bíblia
                  </a>
                );
              })()}
            </div>
            <div className="rounded-2xl bg-black/20 border border-white/10 p-3">
              <p className="text-white/70 text-[11px] uppercase font-bold">Quantidade no álbum</p>
              <p className="font-display font-bold text-base">{owned} unidade{owned > 1 ? "s" : ""}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* -------- Shared shells -------- */

function PageShell({ children, side }: { children: React.ReactNode; side: "left" | "right" }) {
  return (
    <div className="relative w-full h-full min-h-0 overflow-hidden rounded-2xl bg-transparent">
      <div className="relative w-full h-full min-h-0 p-1 sm:p-3">{children}</div>
    </div>
  );
}


/* -------- Page bodies -------- */

/* InfoPage and BackCoverPage removed — album starts directly on category page 1 */

function MapPage({ owned }: { owned: Owned }) {
  return (
    <div className="relative w-full h-full flex flex-col text-amber-950">
      <h2 className="font-display font-extrabold text-xl sm:text-2xl text-center mb-3 drop-shadow">🗺️ Mapa de Distribuição</h2>
      <div className="flex-1 overflow-y-auto bg-amber-50/80 backdrop-blur-sm rounded-xl p-3 border border-amber-700/30 shadow-lg">
        <div className="grid grid-cols-1 gap-2">
          {categories.map((c) => {
            const got = c.stickers.filter((s) => (owned[s.id] || 0) > 0).length;
            const pct = Math.round((got / c.stickers.length) * 100);
            return (
              <div key={c.key} className="flex items-center gap-2 bg-white/70 rounded-lg p-2 border border-amber-700/20">
                <span className="text-xl">{c.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-xs truncate">{c.name}</div>
                  <div className="h-1.5 bg-amber-200 rounded-full overflow-hidden mt-0.5">
                    <div className={`h-full bg-gradient-to-r ${c.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="text-[10px] font-bold tabular-nums">{got}/{c.stickers.length}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function BackCoverPage({ owned }: { owned: Owned }) {
  const total = allStickers.length;
  const collected = allStickers.filter((s) => (owned[s.id] || 0) > 0);
  const missing = allStickers.filter((s) => !(owned[s.id] || 0));
  const repeats = Object.entries(owned)
    .filter(([, c]) => (c || 0) > 1)
    .map(([id, c]) => ({ s: allStickers.find((x) => x.id === +id)!, c: c - 1 }))
    .filter((x) => x.s);
  const repeatCount = repeats.reduce((a, x) => a + x.c, 0);
  const pct = Math.round((collected.length / total) * 100);

  let globalIdx = 0;
  return (
    <div className="relative w-full h-full overflow-y-auto text-amber-950">
      <div className="p-2 sm:p-3">
        <h2 className="font-display font-extrabold text-xl sm:text-2xl text-center mb-2 drop-shadow">📕 Contracapa do Álbum</h2>
        <p className="text-center text-xs sm:text-sm text-amber-900 mb-3 italic">Heróis da Fé — sua coleção sagrada</p>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 mb-3">
          <Stat label="Total" value={total} emoji="📚" />
          <Stat label="Coletadas" value={collected.length} emoji="✅" />
          <Stat label="Faltantes" value={missing.length} emoji="🎯" />
          <Stat label="Repetidas" value={repeatCount} emoji="🔁" />
        </div>

        <div className="bg-white/80 rounded-xl p-2 mb-3 border border-amber-700/30">
          <div className="flex items-center justify-between text-[11px] font-bold mb-1">
            <span>Progresso</span><span>{pct}%</span>
          </div>
          <div className="h-2 bg-amber-200 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-amber-400 to-orange-600" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Rules */}
        <div className="bg-amber-50/90 rounded-xl p-3 mb-3 border border-amber-700/30 text-[11px] sm:text-xs leading-relaxed">
          <p className="font-display font-extrabold mb-1.5 text-sm">🎁 Como ganhar figurinhas</p>
          <ul className="space-y-1 list-disc pl-4">
            <li>A cada <strong>atividade</strong> concluída você ganha 🪙 moedas.</li>
            <li>Assistir um <strong>filme, série ou vídeo</strong> também rende moedas.</li>
            <li>Ler um <strong>versículo, devocional</strong> ou trecho da <strong>Bíblia</strong> dá moedas.</li>
            <li>Com <strong>3 🪙 moedas</strong> você compra um <strong>pacotinho</strong> com 5 figurinhas.</li>
            <li>Cada pacote vem com 4 <strong>Normais</strong> + 1 <strong>Rara</strong> (com chance de <strong>Relíquia</strong>).</li>
            <li>Figurinhas <strong>repetidas</strong> podem ser trocadas na <em>Sala de Trocas</em>.</li>
          </ul>
        </div>

        {/* Detailed list per category */}
        <div className="bg-white/80 rounded-xl p-3 border border-amber-700/30">
          <p className="font-display font-extrabold text-sm mb-2">📋 Numeração completa</p>
          <div className="space-y-3">
            {categories.map((c) => {
              const items = c.stickers.map((s) => {
                const n = String(++globalIdx).padStart(2, "0");
                const count = owned[s.id] || 0;
                return { s, n, count };
              });
              const got = items.filter((x) => x.count > 0).length;
              return (
                <div key={c.key}>
                  <div className="flex items-center justify-between text-[11px] font-display font-bold mb-1">
                    <span>{c.icon} {c.name}</span>
                    <span className="text-amber-700">{got}/{c.stickers.length}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {items.map(({ s, n, count }) => {
                      const status = count === 0 ? "missing" : count > 1 ? "repeat" : "ok";
                      const bg = status === "ok" ? "bg-emerald-100" : status === "repeat" ? "bg-amber-100" : "bg-red-100/60";
                      const dot = status === "ok" ? "✅" : status === "repeat" ? `🔁×${count - 1}` : "❌";
                      return (
                        <div key={s.id} className={`${bg} rounded px-1.5 py-0.5 flex items-center gap-1 text-[10px]`}>
                          <span className="font-mono font-bold">{n}</span>
                          <span className="truncate flex-1">{s.name}</span>
                          <span className="shrink-0">{dot}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-center mt-3 text-[10px] text-amber-800/80 italic">
          ✝️ Cresça na fé colecionando os Heróis da Bíblia ✝️
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, emoji }: { label: string; value: number; emoji: string }) {
  return (
    <div className="bg-white/85 rounded-lg p-1.5 text-center border border-amber-700/30">
      <div className="text-base leading-none">{emoji}</div>
      <div className="font-display font-extrabold text-sm tabular-nums">{value}</div>
      <div className="text-[9px] uppercase tracking-wide text-amber-700">{label}</div>
    </div>
  );
}


function CategoryPage({
  cat, stickers, bg, owned, pageInCat, startIndex, onStickerClick,
}: {
  cat: typeof categories[number];
  stickers: Sticker[];
  bg?: string;
  owned: Owned;
  pageInCat: 1 | 2;
  startIndex: number;
  onStickerClick: (s: Sticker) => void;
}) {
  return (
    <div className="relative w-full h-full">
      {bg && (
        <img aria-hidden src={bg} alt="" loading="eager" decoding="async"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none rounded-xl"
          style={{ opacity: "var(--lemos-scenery-opacity)" }} />
      )}
      <div className="absolute inset-0 bg-amber-50/20 pointer-events-none rounded-xl" />
      <div className="relative h-full min-h-0 p-1 sm:p-3 flex items-center justify-center">
        <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full h-full min-h-0 place-items-stretch" style={{ gridTemplateRows: "repeat(2, minmax(0, 1fr))" }}>
          {stickers.map((s, i) => {
            const has = (owned[s.id] || 0) > 0;
            const globalNum = String(s.id + 1).padStart(3, "0");
            const rarityBadge =
              s.rarity === "reliquia"
                ? { label: "ESPECIAL", cls: "bg-gradient-to-r from-yellow-300 to-amber-500 text-amber-950 border-yellow-200" }
                : s.rarity === "rara"
                ? { label: "RARA", cls: "bg-gradient-to-r from-sky-300 to-indigo-500 text-white border-sky-200" }
                : { label: "NORMAL", cls: "bg-gradient-to-r from-slate-200 to-slate-400 text-slate-900 border-slate-100" };
            const corner = s.rarity === "reliquia" ? "✨" : s.rarity === "rara" ? "⭐" : null;

            return (
              <button
                key={s.id}
                type="button"
                data-sticker
                onClick={(e) => { e.stopPropagation(); onStickerClick(s); }}
                disabled={!has}
                className={`relative w-full h-full min-w-0 min-h-0 overflow-hidden rounded-xl bg-gradient-to-br ${cat.color} p-[3px] shadow-lg flex ${
                  has ? "cursor-pointer hover:scale-[1.06] hover:z-30 transition-transform" : "opacity-95"
                }`}
              >

                {/* Inner white card */}
                <div className="relative w-full h-full min-h-0 bg-white rounded-[10px] flex flex-col overflow-hidden">
                  {/* Number ribbon top-left */}
                  <span className={`absolute top-1 left-1 z-20 text-[9px] font-display font-extrabold px-1.5 py-0.5 rounded-md shadow bg-gradient-to-br ${cat.color} text-white border border-white/60`}>
                    Nº{globalNum}
                  </span>
                  {/* Rarity corner sparkle */}
                  {corner && (
                    <span className="absolute top-1 right-1 z-20 text-sm drop-shadow">{corner}</span>
                  )}
                  {/* Repeat counter */}
                  {has && (owned[s.id] || 0) > 1 && (
                    <span className="absolute top-6 right-1 z-20 text-[9px] bg-red-500 text-white px-1.5 rounded-full leading-tight font-bold shadow">×{owned[s.id]}</span>
                  )}

                  {/* Image area — preenche o recipiente sem deformar a imagem */}
                  <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-gradient-to-b from-white to-amber-50/50">
                    {has && s.image ? (
                      <img
                        src={s.image}
                        alt={s.name}
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />

                    ) : has ? (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-white to-amber-50/40">
                        <span className="text-4xl">{s.emoji}</span>
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-white to-amber-50/40 text-amber-800/40">
                        <span className="text-3xl drop-shadow">❓</span>
                      </div>
                    )}
                  </div>

                  {/* Title + rarity band */}
                  <div className={`w-full bg-gradient-to-r ${cat.color} px-1 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 min-h-[37px] text-white`}>
                    <span className="font-display font-extrabold text-[9px] sm:text-[10px] leading-tight line-clamp-2 text-center drop-shadow">
                      {has ? s.name : "???"}
                    </span>
                    <span className={`text-[7px] font-display font-extrabold px-1.5 py-[1px] rounded-full border ${rarityBadge.cls} leading-none tracking-wider`}>
                      {rarityBadge.label}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StandardHeader({ onHome, coins, variant = "light" }: { onHome: () => void; coins: number; variant?: "light" | "dark" }) {
  const [user, setUser] = useState<{ name: string; avatar?: string } | null>(null);
  useEffect(() => {
    const stored = localStorage.getItem("lemos_user");
    if (stored) { try { setUser(JSON.parse(stored)); } catch { /* noop */ } }
  }, []);
  const dark = variant === "dark";
  return (
    <div className="flex items-center justify-between mb-3">
      <div aria-hidden />
      <div className="flex items-center gap-3">
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${
          dark ? "bg-white/15 border-white/20 text-white" : "bg-white/90 border-amber-700/30 text-foreground"
        }`}>
          <span className="text-lg">🪙</span>
          <span className="font-display font-bold text-base">{coins}</span>
        </div>
        {user && (
          <div className="flex items-center gap-2">
            <div className="text-right hidden sm:block">
              <p className={`font-display text-xs font-bold ${dark ? "text-white" : "text-foreground"}`}>{user.name}</p>
            </div>
            <img loading="lazy" decoding="async" src={user.avatar || iconUsuario} alt={user.name} className="w-10 h-10 rounded-full border-2 border-white/60 shadow-md" />
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   TRADE PANEL — Sala de Trocas funcional
   O usuário oferece uma figurinha repetida e escolhe uma
   faltante para receber (troca simulada com a comunidade).
============================================================ */
function TradePanel({
  owned, repeats, missing, coins, onBack, onHome, onTrade,
}: {
  owned: Owned;
  repeats: { sticker: Sticker; count: number }[];
  missing: Sticker[];
  coins: number;
  onBack: () => void;
  onHome: () => void;
  onTrade: (give: Sticker, get: Sticker) => void;
}) {
  const [offer, setOffer] = useState<Sticker | null>(null);
  const [confirm, setConfirm] = useState<{ give: Sticker; get: Sticker } | null>(null);
  const [done, setDone] = useState<{ give: Sticker; get: Sticker } | null>(null);

  return (
    <div
      className="fixed inset-0 z-40 overflow-y-auto p-4"
      style={{ background: "linear-gradient(180deg, hsl(35,45%,88%), hsl(40,50%,82%))" }}
    >
      <div className="max-w-4xl mx-auto">
        <StandardHeader onHome={onHome} coins={coins} />
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack}
            className="flex items-center gap-2 font-display font-bold bg-white/80 px-3 py-1.5 rounded-full shadow">
            <ChevronLeft className="w-5 h-5" /> Álbum
          </button>
          <h1 className="font-display font-extrabold text-xl">🔄 Sala de Trocas</h1>
          <div className="w-20" />
        </div>

        <div className="bg-white/85 rounded-2xl p-4 mb-4 shadow border">
          <p className="font-display font-bold text-foreground mb-1">📦 Como funciona</p>
          <p className="text-xs text-muted-foreground font-body leading-relaxed">
            Escolha uma <strong>figurinha repetida</strong> para oferecer, depois escolha
            uma <strong>figurinha faltante</strong> que deseja receber. A comunidade
            aceita sua proposta instantaneamente e a troca é registrada no seu álbum.
          </p>
        </div>

        {/* Repetidas para oferecer */}
        <h2 className="font-display font-extrabold text-base mb-2">🎁 Suas figurinhas repetidas</h2>
        {repeats.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-amber-700/30 p-8 text-center bg-white/40 mb-4">
            <p className="font-body text-muted-foreground">Você ainda não tem figurinhas repetidas. Abra mais pacotinhos!</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 mb-6">
            {repeats.map(({ sticker, count }) => {
              const selected = offer?.id === sticker.id;
              return (
                <button
                  key={sticker.id}
                  onClick={() => setOffer(selected ? null : sticker)}
                  className={`bg-white rounded-xl p-2 border-[3px] ${selected ? "border-emerald-500 ring-2 ring-emerald-300" : rarityBorder(sticker.rarity)} shadow-md text-center transition hover:scale-105`}
                >
                  {sticker.image
                    ? <img src={sticker.image} alt={sticker.name} className="w-full aspect-square object-contain" loading="lazy" />
                    : <div className="text-3xl">{sticker.emoji}</div>}
                  <div className="font-display font-bold text-[11px] leading-tight mt-1">{sticker.name}</div>
                  <div className="text-[9px] text-muted-foreground uppercase">{rarityLabel(sticker.rarity)}</div>
                  <div className="mt-1 inline-flex items-center gap-1 bg-red-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">×{count}</div>
                  <div className="mt-2 w-full text-[10px] font-display font-bold py-1 rounded-md text-white" style={{ background: selected ? "#059669" : "linear-gradient(to bottom right,#10b981,#0d9488)" }}>
                    {selected ? "✓ Selecionada" : "Oferecer"}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Faltantes para receber */}
        <h2 className="font-display font-extrabold text-base mb-2">🎯 Figurinhas que faltam no seu álbum ({missing.length})</h2>
        {missing.length === 0 ? (
          <div className="bg-emerald-100 rounded-2xl p-6 text-center border border-emerald-300">
            <p className="font-display font-bold text-emerald-800 text-lg">🎉 Você completou o álbum!</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
            {missing.map((s) => {
              const canTrade = !!offer;
              return (
                <button
                  key={s.id}
                  disabled={!canTrade}
                  onClick={() => offer && setConfirm({ give: offer, get: s })}
                  className={`bg-amber-50 rounded-lg p-2 border border-dashed text-center transition ${canTrade ? "border-amber-700 hover:bg-amber-100 hover:scale-105 cursor-pointer" : "border-amber-700/40 opacity-70 cursor-not-allowed"}`}
                >
                  <div className="text-xl">{canTrade ? "🔄" : "❓"}</div>
                  <div className="text-[9px] font-bold leading-tight">{s.name}</div>
                </button>
              );
            })}
          </div>
        )}

        {!offer && repeats.length > 0 && missing.length > 0 && (
          <p className="text-center text-xs text-muted-foreground font-body mt-4 italic">
            👆 Primeiro selecione uma figurinha repetida para oferecer.
          </p>
        )}
      </div>

      {/* Confirmation modal */}
      {confirm && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setConfirm(null)}
        >
          <div className="bg-white rounded-2xl p-5 max-w-md w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-extrabold text-lg text-center mb-3">Confirmar Troca?</h3>
            <div className="flex items-center justify-around mb-4">
              <div className="text-center">
                <div className="text-[10px] text-muted-foreground font-bold mb-1">VOCÊ OFERECE</div>
                {confirm.give.image
                  ? <img loading="lazy" decoding="async" src={confirm.give.image} alt="" className="w-20 h-20 object-contain mx-auto" />
                  : <div className="text-5xl">{confirm.give.emoji}</div>}
                <div className="text-xs font-bold mt-1">{confirm.give.name}</div>
              </div>
              <div className="text-3xl">↔️</div>
              <div className="text-center">
                <div className="text-[10px] text-muted-foreground font-bold mb-1">VOCÊ RECEBE</div>
                {confirm.get.image
                  ? <img loading="lazy" decoding="async" src={confirm.get.image} alt="" className="w-20 h-20 object-contain mx-auto" />
                  : <div className="text-5xl">{confirm.get.emoji}</div>}
                <div className="text-xs font-bold mt-1">{confirm.get.name}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setConfirm(null)}
                className="flex-1 py-2 rounded-full bg-muted font-display font-bold text-sm">Cancelar</button>
              <button
                onClick={() => {
                  onTrade(confirm.give, confirm.get);
                  setDone(confirm);
                  setOffer(null);
                  setConfirm(null);
                }}
                className="flex-1 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-display font-bold text-sm shadow"
              >
                ✓ Trocar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success toast */}
      {done && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setDone(null)}
        >
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center" onClick={(e) => e.stopPropagation()}>
            <div className="text-5xl mb-2">🎉</div>
            <h3 className="font-display font-extrabold text-lg mb-2">Troca realizada!</h3>
            <p className="text-sm font-body text-muted-foreground mb-4">
              Você recebeu <strong>{done.get.name}</strong> e enviou <strong>{done.give.name}</strong>.
            </p>
            <button onClick={() => setDone(null)}
              className="px-6 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-white font-display font-bold shadow">
              Continuar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
