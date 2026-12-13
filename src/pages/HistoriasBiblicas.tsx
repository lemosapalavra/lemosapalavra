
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
                <img src={unlocked ? "/images/capa-historias-biblicas.webp" : "/images/historias-biblicas-ouro.webp"} alt={unlocked ? "Histórias Bíblicas" : "Histórias Bíblicas: acesso a partir da Conquista de Ouro"} className="mx-auto block w-full object-contain rounded-xl" />
        {loading && <p role="status" className="sr-only">Consultando sua conquista...</p>}
        {unlocked && <section className="mt-4 space-y-3 rounded-2xl bg-white p-4 text-center text-amber-950"><h2 className="text-xl font-bold">Duas histórias por dia</h2><p>Amanhã tem mais duas histórias!</p>{[first, first+1].map(index => <a key={index} href={`/historias-biblicas/historias-biblicas.pdf#page=${pageFor(index)}`} target="_blank" rel="noopener noreferrer" className="block rounded-xl bg-amber-700 p-3 font-bold text-white">Ler história {index+1} / imprimir pelo leitor PDF</a>)}</section>}
      </div>
    </main>
  );
}
