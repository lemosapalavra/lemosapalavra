import { useState, useEffect, useCallback, useRef } from "react";
import { Volume2, Square } from "lucide-react";
import { createPortal } from "react-dom";
import dedicatoriaBg from "@/assets/pergaminho.png";
import { awardOnce } from "@/hooks/useCoins";

import { DEDICATORIA_COINS } from "@/data/coinRewards";


const dedicatoriaTexts: { aramaic: string; pt: string }[] = [
  {
    "aramaic": "",
    "pt": "Esta obra nasceu de um coração que mesmo marcado pelas adversidades da vida, jamais deixou de acreditar no amor de Deus."
  },
  {
    "aramaic": "",
    "pt": "Nasceu do desejo de compartilhar a vida e os ensinamentos de Jesus Cristo, Aquele que é o Caminho, a Verdade e a Vida."
  },
  {
    "aramaic": "",
    "pt": "Dedico a Deus Todo-Poderoso e a Jesus Cristo, meu Senhor e Salvador, que me sustentou quando minhas forças faltaram, me amparou nos momentos de fragilidade e renovou minha esperança diante das incertezas da vida."
  },
  {
    "aramaic": "",
    "pt": "Após sobreviver a cinco AVC´s quando, aos olhos humanos, minha história poderia ter chegado ao fim. Deus, em Sua infinita misericórdia, mostrou-me que ainda havia um propósito, páginas a escrever e uma missão a cumprir."
  },
  {
    "aramaic": "",
    "pt": "Transformou minhas lágrimas em esperança, minhas provações em testemunho e minha vida em uma expressão de Seu infinito amor."
  },
  {
    "aramaic": "",
    "pt": "E nessa caminhada, Deus manifestou Seu cuidado também por meio de pessoas especiais, às quais dedico minha eterna gratidão."
  },
  {
    "aramaic": "",
    "pt": "À minha esposa, Marta, a Cuidadora, por seu amor, sua dedicação e por segurar minha mão nos momentos em que mais precisei."
  },
  {
    "aramaic": "",
    "pt": "Ao meu filho, Matheus o Semper Fy, parte do meu coração, símbolo de amor, força e fidelidade."
  },
  {
    "aramaic": "",
    "pt": "Aos profissionais da saúde, cujas mãos, dedicação e conhecimento contribuíram para minha recuperação."
  },
  {
    "aramaic": "",
    "pt": "À minha irmã, Marisa, e à minha mãe, Rejane, ambas por consideração, porque os mais belos laços da vida nem sempre são escritos pelo sangue, mas pelo amor."
  },
  {
    "aramaic": "",
    "pt": "À minha grande amiga, Eliete, a Salvadora, e a seu esposo, Sr. Livaldo, do 54, minha profunda e eterna gratidão. palavras jamais serão suficientes para expressar."
  },
  {
    "aramaic": "",
    "pt": "E com o coração envolvido pela saudade, à memória do Sr. Arlindo Francisco de Lemos, o eterno Arlindo de Jé. Existem pessoas que partem de nossa presença, mas jamais deixam de viver dentro de nós."
  },
  {
    "aramaic": "",
    "pt": "Que esta obra seja uma pequena semente de fé, plantada no coração de cada criança, de cada jovem e de cada família."
  },
  {
    "aramaic": "",
    "pt": "Que por meio dela, muitos descubram que Jesus continua transformando vidas, enxugando lágrimas, restaurando corações e renovando esperanças."
  },
  {
    "aramaic": "",
    "pt": "Se, através desta obra, uma única criança aprender a amar Jesus, um coração ferido reencontrar a esperança ou uma única alma se aproximar de Deus..."
  },
  {
    "aramaic": "",
    "pt": "Então, cada lágrima derramada, cada batalha enfrentada e cada provação vivida terão valido a pena."
  },
  {
    "aramaic": "",
    "pt": "Esta obra carrega um pouco da minha história, das minhas lágrimas, da minha fé e de toda a minha gratidão."
  },
  {
    "aramaic": "",
    "pt": "É mais do que um projeto.\nÉ a minha fé transformada em missão.\nÉ o testemunho da misericórdia de Deus em minha vida.\nÉ a minha maneira de dizer:"
  },
  {
    "aramaic": "",
    "pt": "Obrigado Senhor, por me permitir ainda estar aqui e servir-Te."
  },
  {
    "aramaic": "",
    "pt": "Que jamais seja para a minha glória, mas sempre para a Tua."
  },
  {
    "aramaic": "",
    "pt": "A Deus, toda a honra, toda a glória e todo o louvor, hoje, amanhã e pelos séculos dos séculos."
  },
  {
    "aramaic": "",
    "pt": "Amém!"
  },
  {
    "aramaic": "",
    "pt": "{{signature}}Marcello Borbas{{/signature}}"
  }
];





function renderRich(text: string) {
  const tokens = text.split(/(\{\{signature\}\}[^]*?\{\{\/signature\}\}|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|\n)/g);
  return tokens.map((tok, i) => {
    if (tok === "\n") return <br key={i} />;
    if (tok.startsWith("{{signature}}") && tok.endsWith("{{/signature}}")) {
      const name = tok.slice("{{signature}}".length, -"{{/signature}}".length);
      return (
      <span
          key={i}
          style={{
            fontFamily: "'Authentic Signature', 'Authentic', 'Mrs Saint Delafield', 'Yellowtail', 'Allura', cursive",
            fontSize: "2.4em",
            fontWeight: 400,
            color: "#704214",
            display: "inline-block",
            lineHeight: 1.1,
            letterSpacing: "0.01em",
          }}
        >
          {name}
        </span>
      );
    }
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return <strong key={i} style={{ color: "#5a2a05" }}>{tok.slice(2, -2)}</strong>;
    }
    if (tok.startsWith("__") && tok.endsWith("__")) {
      return <span key={i} style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}>{tok.slice(2, -2)}</span>;
    }
    if (tok.startsWith("*") && tok.endsWith("*") && tok.length > 2) {
      return <em key={i}>{tok.slice(1, -1)}</em>;
    }
    return <span key={i}>{tok}</span>;
  });
}

interface DedicatoriaModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function DedicatoriaModal({ open: externalOpen, onOpenChange }: DedicatoriaModalProps = {}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [translatedCount, setTranslatedCount] = useState(0);
  const [allAramaicVisible, setAllAramaicVisible] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const isControlled = externalOpen !== undefined;
  const open = isControlled ? externalOpen : internalOpen;
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  const [progress, setProgress] = useState(0);
  const paragraphRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Speech intervals measured from the original 213.168-second recording.
  const intervals = [
    [[0.18,7.95]], [[8.79,16.23]], [[17.10,30.39]],
    [[31.23,38.10],[38.91,47.01]], [[47.82,55.59]], [[56.40,64.71]],
    [[65.43,74.31]], [[75.12,82.26]], [[83.10,90.06]], [[90.90,102.24]],
    [[103.05,115.98]], [[116.79,124.20],[125.01,130.89]],
    [[131.73,139.59]], [[140.43,148.14]], [[149.07,151.29],[152.10,162.21]],
    [[163.02,170.22]], [[171.03,177.96]], [[178.77,180.54],[181.38,188.04],[188.85,190.77]],
    [[191.58,196.29]], [[197.07,200.82]], [[201.63,208.65]], [[209.49,210.12]], [[210.90,212.76]]
  ];
  const time = progress * 213.168;
  const activeParagraph = intervals.findIndex(parts => time >= parts[0][0] && time < parts[parts.length-1][1]);
  const parts = intervals[activeParagraph] || [];
  const speechLength = parts.reduce((sum,[a,b])=>sum+b-a,0);
  const spokenTime = parts.reduce((sum,[a,b])=>sum+Math.max(0,Math.min(time,b)-a),0);
  const wordCount = activeParagraph < 0 ? 0 : dedicatoriaTexts[activeParagraph].pt.trim().split(/\s+/).length;
  const activeWord = parts.some(([a,b])=>time>=a && time<b) && speechLength > 0 ? Math.min(wordCount-1,Math.floor(spokenTime/speechLength*wordCount)) : -1;
  useEffect(() => {
    if (!open) return;
    setTranslatedCount(dedicatoriaTexts.length);
    setAllAramaicVisible(true);
    setProgress(0);
  }, [open]);

  const [speaking, setSpeaking] = useState(false);
  const stopRef = useRef<null | (() => void)>(null);



  const stopSpeech = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setSpeaking(false);
  }, []);

  const startSpeech = useCallback(() => {
    if (stopRef.current) return;
    setProgress(0);
    setSpeaking(true);
    const audio = new Audio("/audio/lia/dedicatoria.mp3?v=20261207");
    const finish = () => { cancelAnimationFrame(frame); setSpeaking(false); stopRef.current = null; };
    let frame = 0;
    const tick = () => { if (Number.isFinite(audio.duration) && audio.duration > 0) setProgress(Math.min(1, audio.currentTime / audio.duration)); frame = requestAnimationFrame(tick); };
    audio.onplaying = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(tick); };
    audio.onpause = () => cancelAnimationFrame(frame);
    audio.onended = () => { setProgress(1); finish(); awardOnce("dedicatoria:lida", DEDICATORIA_COINS, "Você leu a Dedicatória!"); };
    audio.onerror = finish;
    stopRef.current = () => { audio.pause(); audio.onended = null; audio.onerror = null; audio.onplaying = null; audio.onpause = null; cancelAnimationFrame(frame); };
    void audio.play().catch(finish);
  }, []);
  const toggleSpeech = () => { if (speaking) stopSpeech(); else startSpeech(); };

  useEffect(() => {
    if (open) startSpeech();
    else stopSpeech();
    return () => stopSpeech();
  }, [open, startSpeech, stopSpeech]);

  useEffect(() => {
    if (open && speaking && activeParagraph >= 0) paragraphRefs.current[activeParagraph]?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  }, [open, speaking, activeParagraph]);

  const handleClose = () => {
    stopSpeech();
    if (isControlled) onOpenChange?.(false);
    else setInternalOpen(false);
    setTranslatedCount(0);
    setAllAramaicVisible(false);
  };

  return (
    <>
      {open && createPortal(
        <div
          role="dialog" aria-modal="true" aria-label="Dedicatória" className="fixed inset-0 z-[10001] flex items-start justify-center bg-transparent overflow-hidden"
          onClick={handleClose}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full h-[100dvh]"
            style={{ animation: "scrollOpen 0.9s ease-out forwards" }}
          >
            <div
              className="relative h-full"
              style={{ backgroundImage: `url(${dedicatoriaBg})`, backgroundSize: "100% 100%", backgroundRepeat: "no-repeat", backgroundPosition: "center" }}
            >
              <button
                onClick={handleClose}
                className="absolute top-[max(16px,env(safe-area-inset-top))] right-4 w-9 h-9 rounded-full flex items-center justify-center text-lg font-bold hover:scale-110 transition-transform z-20"
                style={{ background: "#6b3a0a", color: "#f7e9c9", boxShadow: "0 2px 6px rgba(0,0,0,0.4)" }}
                aria-label="Fechar"
              >
                ✕
              </button>

              <div
                ref={scrollRef}
                className="overflow-y-auto overscroll-contain relative h-full"
                style={{
                  padding: "max(64px, env(safe-area-inset-top)) clamp(20px, 7vw, 100px) max(32px, env(safe-area-inset-bottom))",
                  color: "#704214",
                  textShadow: "0 1px 1px rgba(255,235,200,0.35)",
                }}
              >
                <div className="relative z-10 mx-auto max-w-4xl">
                  <div className="text-center mb-6">
                    <h2
                      className="text-3xl sm:text-4xl font-bold mb-1"
                      style={{ color: "#5a2a05", fontFamily: "'EB Garamond', serif", letterSpacing: "0.05em" }}
                    >
                      ✦ ܡܩܪܒܢܘܬܐ ✦
                    </h2>
                    <p className="text-base italic tracking-wider" style={{ color: "#7a4a10", fontFamily: "'EB Garamond', serif" }}>
                      Dedicatória
                    </p>
                    <button
                      onClick={toggleSpeech}
                      className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold hover:scale-105 transition-transform"
                      style={{ background: "#6b3a0a", color: "#f7e9c9", boxShadow: "0 2px 6px rgba(0,0,0,0.35)" }}
                      aria-label={speaking ? "Parar leitura" : "Ouvir a dedicatória"}
                    >
                      {speaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      {speaking ? "Parar" : "Ouvir"}
                    </button>
                    <div
                      className="mx-auto mt-3 h-px w-2/3"
                      style={{ background: "linear-gradient(90deg, transparent, #8b5a2b, transparent)" }}
                    />
                  </div>


                  <div className="space-y-5">
                    {dedicatoriaTexts.map((item, i) => {
                      const isTranslated = i < translatedCount;

                      return (
                        <div
                          key={i}
                          ref={el => { paragraphRefs.current[i] = el; }}
                          className="transition-all duration-700 relative rounded-lg px-2"
                          style={{
                            opacity: allAramaicVisible ? 1 : 0,
                            transform: allAramaicVisible ? "translateY(0)" : "translateY(15px)",
                            backgroundColor: "transparent",
                            boxShadow: "none",
                          }}
                        >
                          {item.aramaic && (
                            <p
                              className="text-right text-xl sm:text-2xl leading-relaxed transition-all duration-1000 font-bold"
                              style={{
                                color: "#5a2a05",
                                fontFamily: "'Noto Serif Hebrew', 'Times New Roman', serif",
                                direction: "rtl",
                                opacity: isTranslated ? 0 : 0.95,
                                maxHeight: isTranslated ? 0 : "200px",
                                overflow: "hidden",
                                marginBottom: isTranslated ? 0 : "6px",
                                textShadow: "0 1px 0 rgba(255,235,200,0.4)",
                              }}
                            >
                              {item.aramaic}
                            </p>
                          )}

                          <div
                            className="text-lg sm:text-xl leading-[1.7] whitespace-pre-line transition-all duration-1000 overflow-hidden"
                            style={{
                              color: "#704214",
                              fontFamily: "'Calibri', 'Carlito', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
                              fontWeight: 500,
                              opacity: isTranslated ? 1 : 0,
                              maxHeight: isTranslated ? "800px" : 0,
                              filter: isTranslated ? "none" : "blur(8px)",
                              textAlign: "justify",
                            }}
                          >
                            <p>{item.pt.includes("{{signature}}") ? renderRich(item.pt) : (() => {
                              let wordIndex = -1;
                              return item.pt.split(/(\s+)/).map((token, j) => {
                                if (!token.trim()) return token;
                                wordIndex++;
                                const current = speaking && i === activeParagraph && wordIndex === activeWord;
                                return <span key={j} className={current ? "dedicatoria-word-active" : undefined}>{token}</span>;
                              });
                            })()}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {translatedCount >= dedicatoriaTexts.length && (
                    <div className="text-center mt-6 text-2xl animate-fade-in">
                      ✝️ 🕊️ ✝️
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>, document.body
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Carlito:ital,wght@0,400;0,700;1,400;1,700&family=Allura&family=Pinyon+Script&family=Yellowtail&family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&display=swap');
        .dedicatoria-word-active {
          display:inline-block;
          color:#b45309;
          font-weight:700;
          text-shadow:0 0 8px #ffdc73;
          animation:dedicatoriaWordJump .35s ease-out both;
        }
        @keyframes dedicatoriaWordJump {
          0% { transform:translateY(0) scale(1); }
          45% { transform:translateY(-5px) scale(1.16); }
          100% { transform:translateY(-2px) scale(1.08); }
        }
        @media(prefers-reduced-motion:reduce) { .dedicatoria-word-active { animation:none; } }
        @keyframes scrollOpen {
          0% { transform: scaleY(0.01) scaleX(0.6); opacity: 0; }
          40% { transform: scaleY(0.4) scaleX(0.85); opacity: 0.7; }
          100% { transform: scaleY(1) scaleX(1); opacity: 1; }
        }
      `}</style>
    </>
  );
}
