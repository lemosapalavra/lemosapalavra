import { Download, Printer, Undo2, Redo2, ImagePlus, RotateCcw, Share2, MessageCircle, Images, ZoomIn, ZoomOut, Hand, PaintBucket, Maximize2 } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { PublishPainting } from "./StoryArtGallery";
import { saveToMural, loadMural, updateMuralItem } from "@/lib/mural";

const PALETTE = [
  "#e11d48", "#f97316", "#facc15", "#22c55e", "#0ea5e9", "#6366f1",
  "#a855f7", "#ec4899", "#78350f", "#f5d0a9", "#111827", "#94a3b8",
];

const STORY_PALETTE = [
  { color: "#ef4444", name: "Vermelho" },
  { color: "#991b1b", name: "Vinho" },
  { color: "#e11d48", name: "Rosa escuro" },
  { color: "#ec4899", name: "Rosa" },
  { color: "#f9a8d4", name: "Rosa claro" },
  { color: "#f97316", name: "Laranja" },
  { color: "#facc15", name: "Amarelo" },
  { color: "#f5d0a9", name: "Bege" },
  { color: "#b7794b", name: "Marrom claro" },
  { color: "#78350f", name: "Marrom" },
  { color: "#a3e635", name: "Verde claro" },
  { color: "#22c55e", name: "Verde" },
  { color: "#166534", name: "Verde escuro" },
  { color: "#14b8a6", name: "Turquesa" },
  { color: "#0ea5e9", name: "Azul claro" },
  { color: "#1d4ed8", name: "Azul escuro" },
  { color: "#6366f1", name: "Azul índigo" },
  { color: "#a855f7", name: "Roxo" },
  { color: "#c4b5fd", name: "Lilás" },
  { color: "#94a3b8", name: "Cinza" },
  { color: "#111827", name: "Preto" },
  { color: "#ffffff", name: "Branco" },
];

export default function ColoringCanvas({ image, title, id, storyMode = false, onPaint }: { image: string; title: string; id: string; storyMode?: boolean; onPaint?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<Uint8Array | null>(null);
  const [color, setColor] = useState(PALETTE[3]);
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 800, h: 1000 });
  const [commentOpen,setCommentOpen]=useState(false);
  const [comment,setComment]=useState(()=>localStorage.getItem("lemos:painting:comment:"+id)||"");
  const [ready, setReady] = useState(false);
  const [publication,setPublication]=useState<string|null>(null);
  const storyNumber = /^historia-original-v2-(\d+)$/.test(id) ? Number(id.split("-").pop())+1 : null;
  const isStoryPainting=storyMode||storyNumber!==null;
  const colors=isStoryPainting?STORY_PALETTE:PALETTE.map(color=>({color,name:STORY_PALETTE.find(entry=>entry.color===color)?.name??color}));
  const [zoom, setZoom] = useState(100);
  const [moveOnly,setMoveOnly]=useState(false);
  const [dragging,setDragging]=useState(false);
  const viewportRef=useRef<HTMLDivElement>(null);
  const dragRef=useRef<{id:number;x:number;y:number;left:number;top:number;moved:boolean}|null>(null);
  const zoomAnchor=useRef<{x:number;y:number}|null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const redoRef = useRef<ImageData[]>([]);
  const [canRedo,setCanRedo]=useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const storageKey = `lemos_pintura_devo_${id}`;

  // Carrega o desenho, monta a "máscara" dos contornos e restaura a pintura salva.
  useEffect(() => {
    let cancelled = false;
    setReady(false);
    historyRef.current = [];
    redoRef.current=[];setCanRedo(false);setZoom(100);setMoveOnly(false);setDragging(false);dragRef.current=null;zoomAnchor.current=null;
    setCanUndo(false);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const maxW = 900;
      const scale = Math.min(1, maxW / img.width);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      setDims({ w, h });

      const off = document.createElement("canvas");
      off.width = w; off.height = h;
      const octx = off.getContext("2d")!;
      octx.fillStyle = "#ffffff";
      octx.fillRect(0, 0, w, h);
      octx.drawImage(img, 0, 0, w, h);
      const data = octx.getImageData(0, 0, w, h).data;
      const mask = new Uint8Array(w * h);
      for (let i = 0, j = 0; i < data.length; i += 4, j++) {
        const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
        mask[j] = lum < 110 ? 1 : 0;
      }
      maskRef.current = mask;

      // restaura pintura salva
      requestAnimationFrame(() => {
        const c = canvasRef.current;
        const ctx = c?.getContext("2d");
        if (!c || !ctx) return;
        ctx.clearRect(0, 0, c.width, c.height);
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const prev = new Image();
          prev.onload = () => ctx.drawImage(prev, 0, 0, c.width, c.height);
          prev.src = saved;
        }
        setReady(true);
      });
    };
    img.src = image;
    return () => { cancelled = true; };
  }, [image, storageKey]);

  const save = () => {
    const c = canvasRef.current;
    if (!c) return;
    try { localStorage.setItem(storageKey, c.toDataURL("image/png")); } catch { /* espaço cheio */ }
  };

  const hexToRgb = (hex: string): [number, number, number] => {
    const n = parseInt(hex.replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };

  /** Clique simples: pinta (ou repinta) toda a área fechada. */
  const fillAt = (e: {clientX:number;clientY:number}) => {
    const c = canvasRef.current;
    const mask = maskRef.current;
    if (!ready || !c || !mask) return;
    const ctx = c.getContext("2d")!;
    const r = c.getBoundingClientRect();
    const w = c.width, h = c.height;
    const sx = Math.floor(((e.clientX - r.left) / r.width) * w);
    const sy = Math.floor(((e.clientY - r.top) / r.height) * h);
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) return;
    if (mask[sy * w + sx]) return;

    const before = ctx.getImageData(0,0,w,h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const [rr, gg, bb] = hexToRgb(color);
    const visited = new Uint8Array(w * h);
    const stack: number[] = [sx, sy];
    while (stack.length) {
      const y = stack.pop()!;
      const x = stack.pop()!;
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const m = y * w + x;
      if (visited[m] || mask[m]) continue;
      visited[m] = 1;
      const p = m * 4;
      data[p] = rr; data[p + 1] = gg; data[p + 2] = bb; data[p + 3] = 255;
      stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
    }
    ctx.putImageData(imgData, 0, 0);
    historyRef.current = [...historyRef.current.slice(-9), before];
    setCanUndo(true);redoRef.current=[];setCanRedo(false);
    save();
    onPaint?.();
  };

  // O zoom só muda a visualização; a resolução e os pixels salvos não mudam.
  const changeZoom=(next:number)=>{
    const viewport=viewportRef.current;
    if(next===zoom)return;
    if(viewport&&next>100){
      zoomAnchor.current=zoom===100?{x:0.5,y:0}:{
        x:(viewport.scrollLeft+viewport.clientWidth/2)/Math.max(1,viewport.scrollWidth),
        y:(viewport.scrollTop+viewport.clientHeight/2)/Math.max(1,viewport.scrollHeight)
      };
    }else zoomAnchor.current=null;
    if(next===100)setMoveOnly(false);
    dragRef.current=null;setDragging(false);setZoom(next);
  };
  useLayoutEffect(()=>{
    if(!isStoryPainting)return;
    const viewport=viewportRef.current;if(!viewport)return;
    if(zoom===100){viewport.scrollLeft=0;viewport.scrollTop=0;return;}
    const anchor=zoomAnchor.current;if(!anchor)return;
    viewport.scrollLeft=anchor.x*viewport.scrollWidth-viewport.clientWidth/2;
    viewport.scrollTop=anchor.y===0?0:anchor.y*viewport.scrollHeight-viewport.clientHeight/2;
    zoomAnchor.current=null;
  },[zoom,isStoryPainting]);

  const startDrag=(e:React.PointerEvent<HTMLCanvasElement>)=>{
    if(!isStoryPainting||zoom<=100||!e.isPrimary||e.button!==0||!ready)return;
    const viewport=viewportRef.current;if(!viewport)return;
    dragRef.current={id:e.pointerId,x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop,moved:false};
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const dragImage=(e:React.PointerEvent<HTMLCanvasElement>)=>{
    const drag=dragRef.current;
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)>6){drag.moved=true;setDragging(true);}
    if(drag.moved&&viewportRef.current){viewportRef.current.scrollLeft=drag.left-dx;viewportRef.current.scrollTop=drag.top-dy;}
  };
  const endDrag=(e:React.PointerEvent<HTMLCanvasElement>,cancelled=false)=>{
    const drag=dragRef.current;if(!drag||drag.id!==e.pointerId)return;
    dragRef.current=null;setDragging(false);
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
    if(!cancelled&&!moveOnly&&!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=6)fillAt(e);
  };

  const restore = (redo:boolean) => {
    const c=canvasRef.current,ctx=c?.getContext("2d");
    if(!c||!ctx)return;
    const from=redo?redoRef.current:historyRef.current;
    const to=redo?historyRef.current:redoRef.current;
    const previous=from.pop();if(!previous)return;
    to.push(ctx.getImageData(0,0,c.width,c.height));
    ctx.putImageData(previous,0,0);save();
    setCanUndo(historyRef.current.length>0);setCanRedo(redoRef.current.length>0);
  };
  const undo=()=>restore(false);
  const redo=()=>restore(true);

  const reset = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (c && ctx) { ctx.clearRect(0, 0, c.width, c.height); localStorage.removeItem(storageKey); historyRef.current = []; redoRef.current=[];setCanRedo(false);setCanUndo(false); }
  };

  const exportPainting = (action: "download" | "print" | "mural" | "share" | "publish" = "mural") => {
    if (!ready) return;
    const printWindow = action === "print" ? window.open("", "_blank") : null;
    if (action === "print" && !printWindow) { toast.error("Permita a abertura da janela de impressão."); return; }
    const c = canvasRef.current;
    if (!c) return;
    if(action==="publish"){
      const painted=c.getContext("2d")?.getImageData(0,0,c.width,c.height).data;
      if(!painted||!painted.some((value,i)=>i%4===3&&value>0)){toast.info("Pinte o desenho antes de publicar.");return;}
    }
    const out = document.createElement("canvas");
    out.width = c.width; out.height = c.height;
    const octx = out.getContext("2d")!;
    octx.fillStyle = "#ffffff";
    octx.fillRect(0, 0, out.width, out.height);
    octx.drawImage(c, 0, 0);
    const outline = new Image();
    outline.crossOrigin = "anonymous";
    outline.onload = () => {
      octx.globalCompositeOperation = "multiply";
      octx.drawImage(outline, 0, 0, out.width, out.height);
      if(action==="publish"){
        const thumb=document.createElement("canvas");const ratio=Math.min(1,540/out.width,1000/out.height);
        thumb.width=Math.max(1,Math.round(out.width*ratio));thumb.height=Math.max(1,Math.round(out.height*ratio));
        thumb.getContext("2d")!.drawImage(out,0,0,thumb.width,thumb.height);
        const jpeg=thumb.toDataURL("image/jpeg",0.82);
        if(!jpeg.startsWith("data:image/jpeg;base64,")||jpeg.length>450000){toast.error("Não foi possível preparar a pintura.");return;}
        setPublication(jpeg);return;
      }
      const result = out.toDataURL("image/png");
      if (action === "print" && printWindow) {
        const doc = printWindow.document;
        doc.title = title;
        doc.body.style.margin = "0";
        const picture = doc.createElement("img");
        picture.style.cssText = "display:block;max-width:100%;max-height:95vh;margin:auto;object-fit:contain";
        picture.onload = () => { printWindow.focus(); printWindow.print(); };
        doc.body.appendChild(picture); picture.src = result; return;
      }
      if (action === "share") { out.toBlob(async blob=>{if(!blob)return;const file=new File([blob],title+".png",{type:"image/png"});try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title});else toast.info("Compartilhamento de imagem indisponível. Use Baixar.");}catch{}}, "image/png");return; }
      if (action === "download") {
        const a = document.createElement("a");
        a.href = result; a.download = title + ".png"; a.click(); return;
      }
      try {
        const existing = loadMural().find(item => item.coloringId === id);
        if (existing) updateMuralItem(existing.id, { image: result });
        else saveToMural({ title, image: result, activity: id.startsWith("mulheres-") ? "Colorindo a Palavra" : "Devocionais", coloringId: id, coloringSource: image });
        toast.success("Pintura guardada no Meu Mural!");
      } catch { toast.error("Não foi possível guardar a pintura."); }
    };
    outline.onerror = () => { printWindow?.close(); toast.error("Não foi possível carregar o desenho."); };
    outline.src = image;
  };

  return (
    <div className={storyMode ? "mt-4 w-full bg-transparent p-0 border-0 shadow-none" : "mt-4 rounded-3xl border border-amber-200 bg-white/90 p-3 shadow-sm sm:p-5"}>
      <p className={`font-body text-sm ${storyMode ? "text-white" : "text-amber-800"} mb-3 text-center`}>
        🪣 Escolha uma cor e <strong>toque em cada parte do desenho</strong> para pintar. Sua pintura fica
        <strong> salva</strong> e você pode continuar depois.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2 mb-4 rounded-2xl bg-amber-50 p-3">
        {colors.map(({color:c,name}) => (
          <button
            key={c}
            title={name} aria-label={"Selecionar cor: "+name} aria-pressed={color === c}
            type="button" onClick={() => {setColor(c);setMoveOnly(false);}}
            className={`w-10 h-10 rounded-full border-2 shadow ${color === c ? "border-amber-900 ring-2 ring-amber-600 ring-offset-1 scale-105" : c==="#ffffff" ? "border-gray-400" : "border-white"}`}
            style={{ background: c }}
          />
        ))}
      </div>
      <div className={`mb-3 grid ${isStoryPainting?"grid-cols-6":"grid-cols-5"} gap-1 rounded-2xl border border-amber-200 bg-white p-2`}>
        {[
          { Icon: Download, label: "Baixar", run: () => exportPainting("download"), disabled: !ready },
          { Icon: Printer, label: "Imprimir", run: () => exportPainting("print"), disabled: !ready },
          ...(!isStoryPainting?[{ Icon: Undo2, label: "Desfazer", run: undo, disabled: !ready || !canUndo }]:[]),
          { Icon: isStoryPainting?Images:ImagePlus, label: "Meu Mural", run: () => exportPainting("mural"), disabled: !ready },
          ...(isStoryPainting?[{Icon:Share2,label:"Compartilhar",run:()=>exportPainting("share"),disabled:!ready}]:[]),
          { Icon: RotateCcw, label: "Recomeçar", run: () => { if (window.confirm("Deseja apagar as cores e recomeçar?")) reset(); }, disabled: !ready },
          ...(isStoryPainting?[{Icon:MessageCircle,label:"Comentar",run:()=>setCommentOpen(v=>!v),disabled:!ready}]:[]),
        ].map(({Icon,label,run,disabled},i) => <button key={label} type="button" onClick={run} disabled={disabled} title={label} aria-label={label} className={isStoryPainting?"flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-amber-300 bg-gradient-to-b from-white to-amber-50 px-0.5 py-2 text-violet-950 shadow-sm transition active:scale-95 disabled:opacity-40":"flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl bg-blue-900 px-0.5 py-2 text-white disabled:opacity-40 hover:bg-blue-800"}>{isStoryPainting?<span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300 bg-gradient-to-br text-white shadow-md sm:h-11 sm:w-11" style={{backgroundImage:"linear-gradient(145deg,"+["#38bdf8,#075985","#a78bfa,#5b21b6","#fbbf24,#b45309","#34d399,#047857","#fb7185,#be123c","#818cf8,#4338ca"][i]+")"}}><Icon size={24} strokeWidth={2.4}/></span>:<Icon className="h-5 w-5 sm:h-6 sm:w-6"/>}<span className="text-[9px] font-bold leading-tight break-words max-w-full sm:text-xs">{label}</span></button>)}
      </div>

      {storyNumber!==null&&<div className="mb-3 grid grid-cols-2 gap-2"><button type="button" disabled={!ready} onClick={()=>exportPainting("publish")} className="flex items-center justify-center gap-1 rounded-xl border-2 border-amber-300 bg-gradient-to-b from-violet-600 to-violet-950 p-3 text-sm font-bold text-amber-100 disabled:opacity-50"><ImagePlus size={20}/> Publicar na galeria</button><Link to="/galeria-artistas" className="flex items-center justify-center gap-1 rounded-xl border-2 border-amber-300 bg-amber-50 p-3 text-sm font-bold text-violet-950"><Images size={20}/> Ver galeria</Link></div>}
      {publication&&storyNumber!==null&&<PublishPainting story={storyNumber} image={publication} onClose={()=>setPublication(null)}/>}
      {isStoryPainting&&commentOpen&&<div className="mb-3 rounded-xl bg-white p-3 text-violet-950"><label className="block font-bold text-sm">Meu comentário sobre a pintura (privado)</label><textarea className="mt-2 w-full rounded-lg border border-violet-300 p-2" maxLength={300} value={comment} onChange={e=>setComment(e.target.value)}/><button type="button" className="rounded-lg bg-violet-900 px-3 py-2 text-white" onClick={()=>{localStorage.setItem("lemos:painting:comment:"+id,comment);setCommentOpen(false);toast.success("Comentário salvo neste aparelho!")}}>Salvar comentário</button></div>}
      {isStoryPainting?<div className="mb-2 rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-white to-amber-50 p-2 shadow-md">
        <div role="group" aria-label="Ferramentas da pintura" className="grid grid-cols-6 gap-1">
          {[
            {Icon:Undo2,label:"Desfazer",run:undo,disabled:!ready||!canUndo,active:false},
            {Icon:Redo2,label:"Refazer",run:redo,disabled:!ready||!canRedo,active:false},
            {Icon:ZoomOut,label:"Diminuir zoom",run:()=>changeZoom(Math.max(100,zoom-25)),disabled:!ready||zoom<=100,active:false},
            {Icon:Maximize2,label:"Restaurar tamanho",run:()=>changeZoom(100),disabled:!ready,active:false},
            {Icon:ZoomIn,label:"Aumentar zoom",run:()=>changeZoom(Math.min(300,zoom+25)),disabled:!ready||zoom>=300,active:false},
            {Icon:moveOnly?PaintBucket:Hand,label:moveOnly?"Voltar a pintar":"Mover imagem",run:()=>setMoveOnly(v=>!v),disabled:!ready||zoom<=100,active:moveOnly},
          ].map(({Icon,label,run,disabled,active},i)=><button type="button" key={i} onClick={run} title={label} aria-label={label} aria-pressed={i===5?active:undefined} disabled={disabled} className={"flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl border-2 px-0.5 py-2 font-bold shadow-sm transition active:scale-95 disabled:opacity-35 "+(active?"border-amber-500 bg-gradient-to-b from-amber-300 to-amber-500 text-violet-950":"border-amber-300 bg-gradient-to-b from-violet-500 to-violet-950 text-amber-100")}><Icon size={24} strokeWidth={2.5}/><span className="text-center text-[9px] leading-tight sm:text-xs">{["Desfazer","Refazer","Zoom −",zoom+"%","Zoom +",moveOnly?"Pintar":"Mover"][i]}</span></button>)}
        </div>
        <p className="mt-2 text-center text-xs font-medium text-violet-950">{zoom>100?(moveOnly?"Modo mover: arraste livremente, sem pintar.":"Arraste para mover o desenho; toque para pintar."):"Amplie o desenho para mover e pintar os detalhes."}</p>
      </div>:<>
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-white p-2">
        <button type="button" aria-label="Diminuir zoom" disabled={zoom<=100} onClick={()=>setZoom(v=>Math.max(100,v-25))} className="h-11 w-11 rounded-xl bg-blue-900 text-xl font-bold text-white disabled:opacity-40">−</button>
        <button type="button" onClick={()=>setZoom(100)} title="Restaurar tamanho" className="min-w-20 rounded-xl bg-amber-100 px-3 py-2 font-bold text-amber-900">{zoom}%</button>
        <button type="button" aria-label="Aumentar zoom" disabled={zoom>=300} onClick={()=>setZoom(v=>Math.min(300,v+25))} className="h-11 w-11 rounded-xl bg-blue-900 text-xl font-bold text-white disabled:opacity-40">+</button>
        <span className="w-full text-center text-xs text-amber-800">Amplie para pintar detalhes. Deslize pelas barras para ver outras partes.</span>
      </div>
      </>}
      <div className="relative min-w-0">
      <div ref={viewportRef} className={isStoryPainting ? "mx-auto w-full overflow-auto rounded-none bg-transparent "+(zoom>100?"max-h-[65dvh] overscroll-contain rounded-xl border-2 border-amber-300 bg-white":"border-0") : "mx-auto max-h-[65dvh] w-full overflow-auto rounded-2xl border-2 border-amber-200 bg-white"}>
      <div
        className={storyMode ? "relative overflow-hidden bg-white border-0 rounded-none shadow-none" : "relative overflow-hidden bg-white shadow-inner"}
        style={{ aspectRatio: `${dims.w} / ${dims.h}`, width: `${zoom}%` }}
      >
        <canvas
          ref={canvasRef}
          width={dims.w}
          height={dims.h}
          onClick={isStoryPainting&&zoom>100?undefined:fillAt}
          onPointerDown={startDrag}
          onPointerMove={dragImage}
          onPointerUp={e=>endDrag(e)}
          onPointerCancel={e=>endDrag(e,true)}
          onLostPointerCapture={()=>{dragRef.current=null;setDragging(false);}}
          className={"absolute inset-0 h-full w-full "+(isStoryPainting&&zoom>100?("touch-none "+(dragging?"cursor-grabbing":moveOnly?"cursor-grab":"cursor-crosshair")):"touch-pan-x touch-pan-y cursor-pointer")}
        />
        <img
          src={image}
          alt={`Desenho para colorir — ${title}`}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-contain select-none pointer-events-none"
          style={{ mixBlendMode: "multiply" }}
        />
        {!ready && (
          <span className="absolute inset-0 flex items-center justify-center font-display text-xs text-amber-800">
            Preparando o desenho…
          </span>
        )}
      </div>
      </div>
      </div>
    </div>
  );
}

