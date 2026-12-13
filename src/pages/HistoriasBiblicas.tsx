import { LockKeyhole, Trophy, Unlock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import iconHistorias from "@/assets/historias/icone-historias.png.asset.json";

import { STATUS } from "@/data/tesourosDaPalavra";
import { useRewardExperience } from "@/hooks/useRewardExperience";

export default function HistoriasBiblicas() {
  const { points, loading } = useRewardExperience();
  const required = STATUS.find(s => s.id === "ouro")!.min;
  const unlocked = !loading && points !== null && points >= required;
  const parts = new Intl.DateTimeFormat("en-CA", {timeZone:"America/Sao_Paulo", year:"numeric", month:"2-digit", day:"2-digit"}).formatToParts(new Date());
  const datePart = (type: string) => Number(parts.find(p => p.type === type)?.value);
  const day = Math.floor(Date.UTC(datePart("year"), datePart("month")-1, datePart("day")) / 86400000);
  const first = ((day % 26 + 26) % 26) * 2;
  const pageFor = (index: number) => index + 2 + (index >= 40 ? 1 : 0);
  return (
    <main className="min-h-screen px-4 pt-4 pb-28">
      <div className="mx-auto max-w-lg">
        <PageHeader title="Histórias Bíblicas" subtitle="Um tesouro especial da Palavra de Deus" icon={iconHistorias.url} />
        <img src="/images/capa-historias-biblicas.webp" alt="Capa de Histórias Bíblicas Infantis" className="mx-auto block w-full max-h-[55dvh] object-contain rounded-xl" />
        <section className="mt-4 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-center text-amber-950 shadow-lg">
          <Trophy className="mx-auto mb-2 h-10 w-10 text-amber-600" />
          <h2 className="text-xl font-black">Conquista de Ouro</h2>
          {loading ? <p role="status">Consultando sua conquista...</p> : unlocked ? <p className="mt-2 font-semibold text-green-800"><Unlock className="mr-1 inline h-5 w-5" /> Parabéns! Você conquistou o acesso às histórias bíblicas.</p> : <><p className="mt-2 font-semibold"><LockKeyhole className="mr-1 inline h-5 w-5" /> O conteúdo estará disponível a partir do status Conquista de Ouro.</p><p className="mt-2 text-sm">{points === null ? "Não foi possível consultar seus XP." : `Faltam ${Math.max(0, required - points)} XP para desbloquear.`}</p></>}
          <button type="button" onClick={() => window.dispatchEvent(new Event("lemos:user-menu"))} className="mt-4 w-full rounded-xl bg-amber-800 p-3 font-bold text-white">Confira seu status em seu avatar</button>
        </section>
        {unlocked && <section className="mt-4 space-y-3 rounded-2xl bg-white p-4 text-center text-amber-950"><h2 className="text-xl font-bold">Duas histórias por dia</h2><p>Amanhã tem mais duas histórias!</p>{[first, first+1].map(index => <a key={index} href={`/historias-biblicas/historias-biblicas.pdf#page=${pageFor(index)}`} target="_blank" rel="noopener noreferrer" className="block rounded-xl bg-amber-700 p-3 font-bold text-white">Ler história {index+1} / imprimir pelo leitor PDF</a>)}</section>}
      </div>
    </main>
  );
}
