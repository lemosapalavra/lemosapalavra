import { useState, useEffect, useCallback, useRef } from "react";
import { Volume2, Square } from "lucide-react";
import { createPortal } from "react-dom";
import dedicatoriaBg from "@/assets/pergaminho.png";
import { awardOnce } from "@/hooks/useCoins";

import { DEDICATORIA_COINS } from "@/data/coinRewards";


const dedicatoriaTexts: { aramaic: string; pt: string }[] = [
  {
    "aramaic": "",
    "pt": "Esta obra nasce de um coração que conheceu a dor, enfrentou tribulações, derramou lágrimas,\ne que jamais deixou de acreditar em Deus."
  },
  {
    "aramaic": "",
    "pt": "É dedicado a Deus e a Jesus Cristo, meu único Senhor e Salvador."
  },
  {
    "aramaic": "",
    "pt": "Após sobreviver a cinco AVC´s, onde aos olhos humanos seria o fim, Deus em sua misericórdia iniciava uma nova história em minha vida."
  },
  {
    "aramaic": "",
    "pt": "Manifestou seu amor através de pessoas que colocou em meu caminho,\nàs quais dedico minha eterna gratidão."
  },
  {
    "aramaic": "",
    "pt": "À minha esposa, Marta ( Cuidadora ) que jamais soltou minha mão."
  },
  {
    "aramaic": "",
    "pt": "Ao meu filho, Matheus ( Semper Fy )  uma das bênçãos da minha vida."
  },
  {
    "aramaic": "",
    "pt": "Aos profissionais da saúde, instrumentos da providência divina em meu recomeço."
  },
  {
    "aramaic": "",
    "pt": "À minha amiga Eliete do 54, ( a Salvadora ), e ao seu esposo Sr. Livaldo,\ngestos de amor que levarei comigo por toda a vida."
  },
  {
    "aramaic": "",
    "pt": "À minha irmã Marisa e à minha mãe Rejane, ambas por consideração, família por amor."
  },
  {
    "aramaic": "",
    "pt": "E com saudade, à memória do meu pai de consideração,\nSr. Arlindo Francisco de Lemos, o eterno Arlindo de Jé."
  },
  {
    "aramaic": "",
    "pt": "Deus coloca e tira pessoas de nossas vidas, para cumprir o seu propósito,\nmas elas jamais deixam de viver em nossos corações."
  },
  {
    "aramaic": "",
    "pt": "Esta obra tem um único objetivo:\no de alcançar corações."
  },
  {
    "aramaic": "",
    "pt": "Se por meio dela uma única criança conhecer Jesus,\nou uma única alma se aproximar de Deus, então o objetivo terá sido alcançado."
  },
  {
    "aramaic": "",
    "pt": "Esta é uma obra que carrega minhas cicatrizes,\ne é o meu testemunho de vida e de gratidão a Deus."
  },
  {
    "aramaic": "",
    "pt": "Sou agradecido ao Senhor, pela graça de recomeçar, pela bênção derramada e\npelo privilégio de ainda poder servir-te."
  },
  {
    "aramaic": "",
    "pt": "Que os frutos deste projeto seja eternamente para a tua glória."
  },
  {
    "aramaic": "",
    "pt": "Ao Senhor, toda a honra, e toda a glória agora e para sempre, Amém!"
  },
  {
    "aramaic": "",
    "pt": "{{signature}}Marcello Borbas{{/signature}}"
  },
  {
    "aramaic": "",
    "pt": "Visionário e amante das Sagradas Escrituras"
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
  // Pausas detectadas na gravação de 138,072 s; palavras estimadas dentro de cada trecho.
  const intervals = [[[0,9.497]],[[10.512,15.163]],[[16.203,25.19]],[[26.235,33.099]],[[34.126,38.836]],[[39.877,44.57]],[[45.617,50.944]],[[51.991,61.504]],[[62.546,68.617]],[[69.668,77.547]],[[78.575,87.309]],[[88.317,92.711]],[[93.72,102.575]],[[103.644,110.115]],[[111.15,119.131]],[[120.149,124.073]],[[125.11,130.292]],[[131.335,132.732]],[[133.781,137.114]]];
  const time = progress;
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
    const audio = new Audio("/audio/lia/dedicatoria.mp3?v=07cfee48");
    const finish = () => { cancelAnimationFrame(frame); setSpeaking(false); stopRef.current = null; };
    let frame = 0;
    const tick = () => { if (Number.isFinite(audio.duration) && audio.duration > 0) setProgress(audio.currentTime); frame = requestAnimationFrame(tick); };
    audio.onplaying = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(tick); };
    audio.onpause = () => cancelAnimationFrame(frame);
    audio.onended = () => { setProgress(audio.currentTime); finish(); awardOnce("dedicatoria:lida", DEDICATORIA_COINS, "Você leu a Dedicatória!"); };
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
