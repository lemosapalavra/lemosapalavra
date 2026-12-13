import { LockKeyhole, Trophy } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import iconHistorias from "@/assets/icon-historias.png";

export default function HistoriasBiblicas() {
  return (
    <main className="min-h-screen px-4 pt-4 pb-28">
      <div className="mx-auto max-w-lg">
        <PageHeader title="Histórias Bíblicas" subtitle="Um tesouro especial da Palavra de Deus" icon={iconHistorias} />
        <img src="/images/capa-historias-biblicas.webp" alt="Capa de Histórias Bíblicas Infantis" className="mx-auto block w-full max-h-[55dvh] object-contain rounded-xl" />
        <section className="mt-4 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-center text-amber-950 shadow-lg">
          <Trophy className="mx-auto mb-2 h-10 w-10 text-amber-600" />
          <h2 className="text-xl font-black">Conquista de Ouro</h2>
          <p className="mt-2 font-semibold"><LockKeyhole className="mr-1 inline h-5 w-5" /> O conteúdo estará disponível a partir do status Conquista de Ouro.</p>
          <button type="button" onClick={() => window.dispatchEvent(new Event("lemos:user-menu"))} className="mt-4 w-full rounded-xl bg-amber-800 p-3 font-bold text-white">Confira seu status em seu avatar</button>
        </section>
      </div>
    </main>
  );
}
