import { useState } from "react";
import { animationIds, loadAnimationSchedules, saveAnimationSchedules, type AnimationSchedule, type AnimationId } from "@/lib/animationSchedule";
const labels = { "14bis": "✈️ Aviãozinho", train: "🚂 Trenzinho", kart: "🏎️ Kartzinho" };
export default function AnimationSchedulePanel() {
  const [draft, setDraft] = useState(loadAnimationSchedules);
  const [message, setMessage] = useState("");
  const get = (id: AnimationId): AnimationSchedule => draft[id] ?? { enabled: id === "14bis", start: "", end: "" };
  const update = (id: AnimationId, patch: Partial<AnimationSchedule>) => { setDraft(old => ({...old, [id]: {...get(id), ...patch}})); setMessage(""); };
  return <section className="bg-popover rounded-2xl border border-border p-4 mb-5 shadow-sm">
    <h2 className="text-lg font-bold mb-2">Programação de Animações</h2>
    <p className="text-xs text-muted-foreground mb-3">Datas inclusivas. Sem datas, permanece ativo quando ligado. Configuração neste navegador.</p>
    <div className="grid gap-3 sm:grid-cols-3">
      {animationIds.map(id => <div key={id} className="rounded-xl border p-3 space-y-2 min-w-0">
        <h3 className="font-bold">{labels[id]}</h3>
        <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={get(id).enabled} onChange={e=>update(id,{enabled:e.target.checked})}/> Ativar</label>
        <label className="block text-xs">Data inicial<input type="date" className="block w-full rounded border bg-background p-2" value={get(id).start} onChange={e=>update(id,{start:e.target.value})}/></label>
        <label className="block text-xs">Data final<input type="date" className="block w-full rounded border bg-background p-2" min={get(id).start || undefined} value={get(id).end} onChange={e=>update(id,{end:e.target.value})}/></label>
        <button type="button" className="w-full rounded-lg bg-amber-500 text-amber-950 font-bold p-2" onClick={()=>{ const cfg=get(id); if(cfg.start && cfg.end && cfg.start>cfg.end){setMessage("A data final deve ser igual ou posterior à inicial.");return;} try{saveAnimationSchedules({...loadAnimationSchedules(),[id]:cfg});setMessage(labels[id]+" — programação salva neste navegador.");}catch{setMessage("Não foi possível salvar.");}}}>Salvar</button>
      </div>)}
    </div>
    <p role="status" className="text-sm mt-2">{message}</p>
    <p className="text-xs text-muted-foreground mt-2">Trenzinho e kartzinho: programação cadastrável, exibição ainda depende da integração das animações.</p>
  </section>;
}
