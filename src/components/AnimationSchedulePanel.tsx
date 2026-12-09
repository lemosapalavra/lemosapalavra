import ChristmasThemePanel from "./ChristmasThemePanel";
import { useState } from "react";
import { toast } from "sonner";
import { animationIds, loadAnimationSchedules, saveAnimationSchedules, type AnimationSchedule, type AnimationId } from "@/lib/animationSchedule";
const labels = { "14bis": "✈️ Aviãozinho", train: "🚂 Trenzinho", kart: "🏎️ Kartzinho" };
const initial = (id: AnimationId): AnimationSchedule => ({ enabled: id === "14bis", start: "", end: "" });
export default function AnimationSchedulePanel() {
  const [draft, setDraft] = useState(loadAnimationSchedules);
  const [feedback, setFeedback] = useState<Partial<Record<AnimationId, {ok: boolean; text: string}>>>({});
  const get = (id: AnimationId) => draft[id] ?? initial(id);
  const update = (id: AnimationId, patch: Partial<AnimationSchedule>) => {
    setDraft(old => ({...old, [id]: {...(old[id] ?? initial(id)), ...patch}}));
    setFeedback(old => ({...old, [id]: undefined}));
  };
  const save = (id: AnimationId) => {
    const cfg = get(id);
    const report = (ok: boolean, text: string) => {
      setFeedback(old => ({...old, [id]: {ok, text}}));
      if (ok) toast.success(text, {description: labels[id] + " — neste navegador"});
      else toast.error(text);
    };
    if (cfg.start && cfg.end && cfg.start > cfg.end) {
      report(false, "A data final deve ser igual ou posterior à inicial.");
      return;
    }
    try {
      saveAnimationSchedules({...loadAnimationSchedules(), [id]: cfg});
      const saved = loadAnimationSchedules()[id];
      if (!saved || saved.enabled !== cfg.enabled || saved.start !== cfg.start || saved.end !== cfg.end || saved.invitation !== cfg.invitation) throw new Error("Falha na confirmação");
      report(true, "Alterações salvas com sucesso!");
    } catch {
      report(false, "Não foi possível salvar as alterações. Tente novamente.");
    }
  };
  return <section className="bg-popover rounded-2xl border border-border p-4 mb-5 shadow-sm">
    <h2 className="text-lg font-bold mb-2">Programação de Animações</h2>
    <p className="text-xs text-muted-foreground mb-3">Datas inclusivas. Sem datas, permanece ativo quando ligado. Configuração neste navegador.</p>
    <div className="grid gap-3 sm:grid-cols-3">
      {animationIds.map(id => <div key={id} className="rounded-xl border p-3 space-y-2 min-w-0">
        <h3 className="font-bold">{labels[id]}</h3>
        <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={get(id).enabled} onChange={e=>update(id,{enabled:e.target.checked})}/> Ativar</label>
        <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={get(id).invitation ?? (id === "14bis")} onChange={e=>update(id,{invitation:e.target.checked})}/> Exibir aviso</label>
        <label className="block text-xs">Data inicial<input type="date" className="block w-full rounded border bg-background p-2" value={get(id).start} onChange={e=>update(id,{start:e.target.value})}/></label>
        <label className="block text-xs">Data final<input type="date" className="block w-full rounded border bg-background p-2" min={get(id).start || undefined} value={get(id).end} onChange={e=>update(id,{end:e.target.value})}/></label>
        <button type="button" className="w-full rounded-lg bg-amber-500 text-amber-950 font-bold p-2" onClick={()=>save(id)}>Salvar alterações</button>
        {feedback[id] && <p role={feedback[id]?.ok ? "status" : "alert"} className={feedback[id]?.ok ? "rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 p-2 text-sm font-bold" : "rounded-lg bg-red-50 border border-red-300 text-red-800 p-2 text-sm font-bold"}>{feedback[id]?.ok ? "✓ " : ""}{feedback[id]?.text}</p>}
      </div>)}
    </div>
    <div className="mt-4"><ChristmasThemePanel /></div>
    <p className="text-xs text-muted-foreground mt-2">Trenzinho e kartzinho: programação cadastrável, exibição ainda depende da integração das animações.</p>
  </section>;
}
