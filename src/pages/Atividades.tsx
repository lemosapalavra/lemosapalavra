import { useNavigate } from "react-router-dom";
import BrincandoBiblia from "@/components/BrincandoBiblia";
import { useEffect, useState } from "react";
import JogosInterativos from "@/components/JogosInterativos";
import CompleteVersiculo from "@/components/CompleteVersiculo";

/** Cenario APRENDA com quatro desafios Quem Sou Eu. */
export default function Atividades() {
  const navigate = useNavigate();
  const [selectedGame,setSelectedGame] = useState<"memory"|"jigsaw"|"wordbuilder"|"quiz"|"verse"|null>(null);
  useEffect(() => {
    if (!selectedGame) return;
    window.dispatchEvent(new CustomEvent("lemos:lia-context", { detail: selectedGame }));
    return () => { window.dispatchEvent(new CustomEvent("lemos:lia-context", { detail: null })); };
  }, [selectedGame]);
  useEffect(() => {
    if (!selectedGame) return;
    const handleBack = (event: Event) => {
      event.preventDefault();
      setSelectedGame(null);
    };
    window.addEventListener("lemos:back", handleBack);
    return () => window.removeEventListener("lemos:back", handleBack);
  }, [selectedGame]);

  return (
    <main id="aprenda-novo" className="relative isolate h-[100dvh] w-full overflow-hidden bg-[var(--lemos-scenery-base)]">
      <img src="/Aprenda.webp" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center lemos-scenery" />
      <BrincandoBiblia onBack={() => { if (window.history.state?.idx > 0) navigate(-1); else navigate("/", { replace: true }); }} onGameSelect={setSelectedGame} />
      {selectedGame === "verse" ? <CompleteVersiculo onClose={()=>setSelectedGame(null)} /> : selectedGame && <JogosInterativos game={selectedGame} onClose={()=>setSelectedGame(null)} />}
    </main>
  );
}
