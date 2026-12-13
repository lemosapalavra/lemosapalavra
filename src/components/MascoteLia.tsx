import { useActiveAnimationTheme } from "@/lib/animationSchedule";
import { useChristmasLia } from "./ChristmasAccessories";
import { encouragement, messageForDay } from "@/data/encantamento";
import { useLiaHighlight } from "@/lib/useLiaHighlight";
import { getLiaFeminineVoice } from "@/lib/liaVoice";
import { useIconVisible } from "@/lib/iconVisibility";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import { useLocation } from "react-router-dom";
const liaForPages = "/lia-paginas.webp";
const liaFallback = "/lia-mascote.png";
import { Button } from "@/components/ui/button";

const cleanSpeechText = (text: string) => text.replace(/[^\p{L}\p{N}\p{P}\p{Zs}\n]/gu, "").replace(/\s+/g, " ").trim();

/**
 * LIA — mascote guia do site.
 * Fica recolhida como um ícone pequeno (não atrapalha no celular).
 * Passar o mouse abre a ajuda automaticamente; no celular, um toque abre;
 * ao sair com o mouse, a ajuda recolhe; no celular, outro toque recolhe.
 *
 * O texto do balão muda conforme a página E conforme o contexto enviado
 * por outras telas pelo evento `lemos:lia-context` (atividade aberta,
 * figurinha ampliada, etc.), nunca repetindo a mesma fala.
 */

const PAGE_TIPS: Record<string, string> = {
  "/": "Oi estrelinha!\n\nAqui é tudo bem facinho!\n\nToque nos ícones e embarque numa aventura bíblica!\n\nNo sininho, tem novidades! Na sua fotinha, estão suas conquistas!\n\nLá embaixo, você descobre como espalhar o amor de Deus!\n\nTerminou uma atividade? Ganhou moedinhas!\n\nCom elas, você compra pacotinhos, coleciona figurinhas e troca as repetidas!\n\nBem divertido!\n\nVamos brincar, aprender e descobrir as maravilhas da Palavra de Deus?\n\nVem comigo!",
  "/biblia": "Olha! Esta é a Bíblia, o seu guia de vida!\n\nEscolha o Antigo ou o Novo Testamento e embarque numa linda aventura pela Palavra de Deus!\n\nE sabe o que é mais legal? Enquanto você lê e aprende, também ganha moedinhas!\n\nA cada página, uma nova descoberta. Cada palavrinha é uma sementinha de amor que Jesus planta em seu coração!",
  "/louvores": "Oi, que tal cantarmos?\n\nEscolha uma música, solte a voz e espalhe alegria por todo lugar!\n\nSabia que cantar louvores é uma linda maneira de agradecer e demonstrar nosso amor a Deus?\n\nCante com o coração, divirta-se e ganhe moedinhas!",
  "/veja": "Oba, Hoje tem cinema!\n\nEscolha um vídeo e embarque numa aventura cheia de histórias incríveis da Bíblia!\n\nCada história traz uma linda lição de fé, amor e amizade com Deus!\n\nAssista, aprenda e ainda ganhe moedinhas!",
  "/ouca": "Oi, que tal cantarmos?\n\nEscolha uma música, solte a voz e espalhe alegria por todo lugar!\n\nSabia que cantar louvores é uma linda maneira de agradecer e demonstrar nosso amor a Deus?\n\nCante com o coração, divirta-se e ganhe moedinhas!",
  "/musicas": "Oi, que tal cantarmos?\n\nEscolha uma música, solte a voz e espalhe alegria por todo lugar!\n\nSabia que cantar louvores é uma linda maneira de agradecer e demonstrar nosso amor a Deus?\n\nCante com o coração, divirta-se e ganhe moedinhas!",
  "/lemosplay": "Oba, Hoje tem cinema!\n\nEscolha um vídeo e embarque numa aventura cheia de histórias incríveis da Bíblia!\n\nCada história traz uma linda lição de fé, amor e amizade com Deus!\n\nAssista, aprenda e ainda ganhe moedinhas!",
  "/jogos": "Vamos brincar e aprender! 🧩 Escolha Memória, Quiz, Quebra-Cabeça ou Palavras. Depois volte ao Aprenda para mais descobertas! ✨",
  "/atividades": "Olá! Que tal brincarmos e aprendermos um pouquinho a mais com a Bíblia?\n\nEscolha um joguinho ou encare o desafio Quem Sou Eu de hoje!\n\nCada desafio é uma aventura cheia de descobertas sobre a Palavra de Deus!\n\nDivirta-se, complete as atividades e ganhe muitas moedinhas!",
  "/devocionais": "Olá! Vamos ler o devocional de hoje?\n\nTem uma mensagem especial de Deus esperando por você!\n\nLeia e encha seu coração de amor e ainda ganhe moedinhas!\n\nCada devocional é um carinho de Deus que ilumina seu dia e ensina seu coração a espalhar amor e bondade!",
  "/pedidos-oracao": "Olá, que tal conversarmos com Deus hoje?\n\nOrar é abrir seu coraçãozinho e contar tudinho para Ele, é como fazemos com nosso melhor amigo!\n\nA cada oração, seu coração se enche de fé, amor e esperança!\n\nOre com carinho e ainda ganhe moedinhas!",
  "/tesouros": "Tesouros da Palavra! 🏆 Aqui você acompanha seus status e descobre os materiais bíblicos que poderá desbloquear! ✨",
  "/album": "Bem-vindo ao Álbum de volume um!\n\nQue tal colecionar figurinhas e descobrir histórias incríveis da Bíblia?\n\nJunte suas moedinhas, abra pacotinhos e encontre novas surpresas!\n\nCada figurinha é um pedacinho dessa linda aventura com Deus!\n\nComplete seu álbum e prepare-se para o próximo desafio!",
  "/historias-do-dia": "Oi estrelinha! Todos os dias temos duas histórinhas bíblicas para você! Leia cada uma até o final e ganhe cinco moedinhas por leitura. Amanhã tem mais!",
  "/historias-biblicas": "Oi estrelinha! Todos os dias temos duas histórinhas bíblicas para você! Leia cada uma até o final e ganhe cinco moedinhas por leitura. Amanhã tem mais!",
  "/login": "Olá, é uma imensa alegria ter você por aqui!\nSeja muito bem-vindo ao nosso cantinho de fé, amor e descobertas!\n\nVamos lá! Comece entrando com o Google ou clique no envelope para receber seu link por e-mail.\n\nFacilite seu acesso! Baixe o atalho no celular, espere um pouquinho e prontinho!\n\nAgora é só aproveitar! Jesus te ama e nós também!",
  "/login-sms": "Trim-trim! 📱 Digite seu código e venha brincar! ✨",
  "/admin/whatsapp": "Oie! 💌 Vamos cuidar dos recadinhos? 🌷",
  "/familia": "Ebaaa, família! 🥰 Vamos aprender e brincar juntos? 🌻",
  "/config": "Psiu! ⚙️ Aqui ficam os ajustes especiais! ✨",
  "/estatisticas": "Uauuu! 📊 Vamos ver os números das aventuras? ⭐",
};

/** Falas por contexto — enviadas por `lemos:lia-context`. */
const CONTEXT_TIPS: Record<string, string> = {
  "biblia:pesquisar": "Vamos explorar a Bíblia?\n\nBem-vindo ao Pesquisar na Bíblia!\n\nQuer encontrar uma história, um versículo ou uma palavra especial de Deus?\n\nÉ bem facinho! Digite o que procura e deixe a Bíblia revelar suas lindas mensagens!\n\nCada pesquisa é uma nova descoberta, cheia de fé, amor e sabedoria!\n\nVamos descobrir juntinhos os tesouros da Palavra de Deus!",
  "biblia:novo": "Agora vamos começar uma nova aventura!\n\nEste é o Novo Testamento!\n\nAqui você vai conhecer a linda história de Jesus, desde seu nascimento até seus milagres, ensinamentos e sua maravilhosa ressurreição!\n\nDescubra como Jesus ensinou o amor, o perdão, a bondade e nos mostrou o caminho para Deus!\n\nAbra seu coração, caminhe com Jesus nessa aventura e ganhe moedinhas enquanto aprende!",
  "biblia:antigo": "Agora é a hora! Vamos viajar no tempo?\n\nBem-vindo ao Velho Testamento!\n\nAqui começa uma aventura incrível, desde a criação do mundo até as histórias de Noé, Abraão, Moisés e do corajoso Davi!\n\nCada história revela o amor, as promessas e os ensinamentos de Deus!\n\nAbra seu coração, descubra essas maravilhas e ganhe moedinhas enquanto aprende!",
  "quiz": "Bem-vindo ao Quiz Bíblico de hoje!\n\nBrinque e descubra as maravilhas da Bíblia!\n\nNo Quiz Bíblico de hoje, cada perguntinha é uma aventura cheia de surpresas e descobertas sobre Deus!\n\nPense com carinho, escolha suas respostas e mostre tudo o que aprendeu!\n\nComplete os desafios, divirta-se e ganhe muitas moedinhas!",
  "activity:Quiz Bíblico": "Bem-vindo ao Quiz Bíblico de hoje!\n\nBrinque e descubra as maravilhas da Bíblia!\n\nNo Quiz Bíblico de hoje, cada perguntinha é uma aventura cheia de surpresas e descobertas sobre Deus!\n\nPense com carinho, escolha suas respostas e mostre tudo o que aprendeu!\n\nComplete os desafios, divirta-se e ganhe muitas moedinhas!",
  "activity:Quem Sou Eu? — Parte 3": "Olá! Chegamos ao Quem Sou Eu de hoje — Parte 3!\n\nPreparado para desvendar novos mistérios da Bíblia?\n\nLeia as dicas, pense com carinho e descubra quem está escondidinho em cada desafio!\n\nCada resposta é uma nova descoberta sobre os personagens da Palavra de Deus!\n\nVamos brincar, aprender e descobrir tudinho juntinhos!",
  "memory": "Vamos brincar de Memória!\n\nVire duas cartinhas e tente encontrar os personagens iguais!\n\nCada imagem esconde um amiguinho que já conhecemos nas histórias da Bíblia!\n\nPreste atenção, guarde as imagens na memória e encontre todos os pares!\n\nComplete o desafio ganhando moedinhas!",
  "coloring": "Obaaa, artista! 🎨 Pinte bem bonito e ganhe moedinhas! 🪙",
  "pairs": "Quem combina? 🧩 Encontre os pares certinhos! 💕",
  "jigsaw": "Chegou a hora do Quebra-Cabeça!\n\nQue tal juntar as pecinhas e descobrir uma linda cena da Bíblia?\n\nOlhe com atenção, encaixe cada pecinha no seu lugar e veja a história ganhar vida!\n\nCada imagem montada revela uma surpresa especial da Palavra de Deus!\n\nComplete o desafio, ganhe moedinhas e troque por pacotinhos de figurinhas para seu álbum!",
  "wordbuilder": "Olá, este é o Construtor de Palavras!\n\nAqui você monta as palavrinhas com sabedoria!\n\nCada letrinha monta uma palavrinha. É muito bom descobrir sobre a Palavra de Deus!\n\nPense com carinho, escolha suas letrinhas e mostre o que aprendeu!\n\nMonte as palavrinhas e divirta-se ganhando muitas moedinhas!",
  "wordsearch": "Detetive de palavras! 🔎 Ache todas as escondidinhas! 🎉",
  "maze": "Cadê a saída? 🗺️ Encontre o caminho! Eu torço por você! 💛",
  "crossword": "Vamos descobrir palavras? 🔤 Complete a cruzadinha! ✨",
  "connectdots": "Um, dois, três! 🌟 Ligue a frase à imagem certa! 💕",
  "assemble": "Peça daqui, peça dali! 🧩 Monte e descubra a história! ✨",
  "edu:circles": "Obaaa, cores! 🖍️ Pinte os círculos certinhos! 🌈",
  "edu:connect": "Vamos ligar as cores? 🌈 Una os pontinhos! 💫",
  "album:cover": "Uau, Volume 1! 📒 Junte moedinhas e complete seu álbum! 🪙🎁",
  "album:pages": "Oba... Chegou a hora das figurinhas!\n\nCom apenas 3 moedinhas, você abre um pacotinho com 5 figurinhas surpresa!\n\nQue emoção! Será que vem aquela figurinha que falta no seu álbum?\n\nAbra, descubra, colecione e divirta-se nessa aventura bíblica!",
  "album:sticker": "Que figurinha lindaaa! 🤩 Dê zoom e leia sua história! 📖",
  "album:pack": "Tcharããã, clique no pacotinho para abrir e surpreenda-se! 🎁✨",
  "album:trade": "Repetiu? 🔄 Vamos trocar pela figurinha que falta! 😄",
};

export default function MascoteLia({ docked = false }: { docked?: boolean } = {}) {
  const christmasLia = useChristmasLia();
  const activeTheme = useActiveAnimationTheme();
  const location = useLocation();
  const onHome = location.pathname === "/";
  const onAlbum = location.pathname === "/album";
  const onVideos = ["/lemosplay", "/veja", "/ouca", "/musicas", "/louvores"].includes(location.pathname);
  const persistentHelp = onAlbum || onVideos;
  // On content-heavy screens, keep the assistant compact so it does not cover questions or text.
  const compactLia = !onHome;
  const liaSize = "w-[clamp(120px,41.28vw,196.8px)] h-[clamp(120px,41.28vw,196.8px)]";
  
  const [expanded, setExpanded] = useState(false);
  const [position, setPosition] = useState<{x:number;y:number} | null>(() => {
    try { const p = JSON.parse(localStorage.getItem("lemos_lia_position") || "null"); return p && Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null; } catch { return null; }
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{id:number;x:number;y:number;left:number;top:number;moved:boolean} | null>(null);
  const suppressClick = useRef(false);
  const clampPosition = (x:number,y:number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    return { x: Math.max(0, Math.min(x, window.innerWidth - (rect?.width || 170))), y: Math.max(0, Math.min(y, window.innerHeight - (document.querySelector("[data-lemos-bottom-nav]")?.getBoundingClientRect().height || 0) - (rect?.height || 170) - 8)) };
  };
  useEffect(() => {
    const resize = () => setPosition(p => p ? clampPosition(p.x,p.y) : null);
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [location.pathname]);
  const startDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    suppressClick.current = false;
    drag.current = {id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,moved:false};
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const moveDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX-d.x, dy = e.clientY-d.y;
    if (!d.moved && Math.hypot(dx,dy)<7) return;
    d.moved = true;
    suppressClick.current = true;
    setPosition(clampPosition(d.left+dx,d.top+dy));
  };
  const endDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (d.moved) {
      const p = clampPosition(d.left+e.clientX-d.x,d.top+e.clientY-d.y);
      setPosition(p);
      try { localStorage.setItem("lemos_lia_position",JSON.stringify(p)); } catch {}
    }
    drag.current = null;
  };
  const dragProps = { onPointerDown:startDrag,onPointerMove:moveDrag,onPointerUp:endDrag,onPointerCancel:() => {drag.current=null;},onClickCapture:(e:ReactMouseEvent<HTMLButtonElement>) => {if(suppressClick.current){e.preventDefault();e.stopPropagation();suppressClick.current=false;}} };
  const floatingStyle = position ? {left:position.x,top:position.y,bottom:"auto",right:"auto"} : undefined;
  const [speaking,setSpeaking] = useState(false);
  const [boundaryIndex,setBoundaryIndex] = useState<number | null>(null);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
  const recordedAudioRef = useRef<HTMLAudioElement | null>(null);
  const [context, setContext] = useState<string | null>(null);

  // Recolhe ao trocar de página
  useEffect(() => { setExpanded(false); setContext(null); recordedAudioRef.current?.pause(); recordedAudioRef.current = null; window.speechSynthesis?.cancel(); speechRef.current=null; setSpeaking(false); }, [location.pathname]);
  useEffect(() => () => { recordedAudioRef.current?.pause(); window.speechSynthesis?.cancel(); }, []);

  useEffect(() => {
    const onCtx = (e: Event) => { recordedAudioRef.current?.pause(); recordedAudioRef.current = null; window.speechSynthesis?.cancel(); speechRef.current = null; setSpeaking(false); setContext(((e as CustomEvent).detail as string) || null); };
    window.addEventListener("lemos:lia-context", onCtx);
    return () => window.removeEventListener("lemos:lia-context", onCtx);
  }, []);

  // Enquanto não houver usuário (site em tons de cinza), a LIA fala apenas
  // sobre como entrar ou criar a conta.
  const [logged, setLogged] = useState<boolean>(() => {
    try { return !!localStorage.getItem("lemos_user"); } catch { return false; }
  });
  useEffect(() => {
    const sync = () => { try { setLogged(!!localStorage.getItem("lemos_user")); } catch {} };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("lemos:coins", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("lemos:coins", sync);
    };
  }, [location.pathname]);

  const LOGIN_TIP =
    "Oieee! 💛 Entre ou crie sua conta para brincar! 🎈";

  const currentContext = context;
  const activityMessage = currentContext && CONTEXT_TIPS[currentContext] ? CONTEXT_TIPS[currentContext] : currentContext?.startsWith("activity:")
    ? `Obaaa! 📖 ${currentContext.slice(9)}! Vamos descobrir as respostas juntinhos? 🌟`
    : null;
  const message = location.pathname === "/login" || location.pathname === "/login-sms"
    ? PAGE_TIPS[location.pathname]
    : (["/historias-biblicas", "/historias-do-dia"].includes(location.pathname) ? PAGE_TIPS[location.pathname] : undefined) || activityMessage || (currentContext && CONTEXT_TIPS[currentContext]) || PAGE_TIPS[location.pathname] || (!logged ? LOGIN_TIP : PAGE_TIPS["/"]);

  const ACTIVITY_HIGHLIGHTS: Record<string, string> = {
    "quiz": "No Quiz Bíblico de hoje, cada perguntinha é uma aventura cheia de surpresas e descobertas sobre Deus!",
    "activity:Quiz Bíblico": "No Quiz Bíblico de hoje, cada perguntinha é uma aventura cheia de surpresas e descobertas sobre Deus!",
    "activity:Quem Sou Eu? — Parte 3": "Cada resposta é uma nova descoberta sobre os personagens da Palavra de Deus!",
    "memory": "Cada imagem esconde um amiguinho que já conhecemos nas histórias da Bíblia!",
    "jigsaw": "Cada imagem montada revela uma surpresa especial da Palavra de Deus!",
    "wordbuilder": "Cada letrinha monta uma palavrinha. É muito bom descobrir sobre a Palavra de Deus!",
  };
  const activityHighlight = location.pathname === "/atividades" && currentContext ? ACTIVITY_HIGHLIGHTS[currentContext] : undefined;
  const activityParts = activityHighlight ? message.split(activityHighlight) : null;

  const highlighted = useLiaHighlight(message, speaking, recordedAudioRef.current, boundaryIndex);
  const toggleSpeech = () => {
    setBoundaryIndex(null);
    if (speaking) { recordedAudioRef.current?.pause(); recordedAudioRef.current = null; window.speechSynthesis?.cancel(); speechRef.current=null; setSpeaking(false); return; }
    recordedAudioRef.current?.pause();
    recordedAudioRef.current = null;
    window.speechSynthesis?.cancel();
    if (location.pathname === "/biblia" && currentContext === "biblia:pesquisar") {
      const audio = new Audio("/audio/lia/lia-pesquisa-biblia.mp3");
      recordedAudioRef.current = audio;
      audio.onended = () => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); } };
      audio.onerror = () => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); speakBrowserVoice(); } };
      setSpeaking(true);
      void audio.play().catch(() => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); speakBrowserVoice(); } });
      return;
    }
    if (location.pathname === "/biblia" && currentContext === "biblia:novo") {
      const audio = new Audio("/audio/lia/lia-biblia-novo-testamento.mp3");
      recordedAudioRef.current = audio;
      audio.onended = () => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); } };
      audio.onerror = () => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); speakBrowserVoice(); } };
      setSpeaking(true);
      void audio.play().catch(() => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); speakBrowserVoice(); } });
      return;
    }
    if (location.pathname === "/biblia" && currentContext === "biblia:antigo") {
      const audio = new Audio("/audio/lia/lia-biblia-velho-testamento.mp3");
      recordedAudioRef.current = audio;
      audio.onended = () => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); } };
      audio.onerror = () => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); speakBrowserVoice(); } };
      setSpeaking(true);
      void audio.play().catch(() => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); speakBrowserVoice(); } });
      return;
    }
    if (location.pathname === "/atividades" && (currentContext === "activity:Quem Sou Eu? — Parte 3" || currentContext === "activity:Quiz Bíblico" || currentContext === "quiz" || currentContext === "wordbuilder" || currentContext === "memory" || currentContext === "jigsaw")) {
      const audio = new Audio(currentContext === "activity:Quem Sou Eu? — Parte 3" ? "/audio/lia/lia-quem-sou-eu-parte-3.mp3" : currentContext === "wordbuilder" ? "/audio/lia/lia-construtor-palavras.mp3" : currentContext === "memory" ? "/audio/lia/lia-memoria.mp3" : currentContext === "jigsaw" ? "/audio/lia/lia-quebra-cabeca.mp3" : "/audio/lia/lia-quiz-biblico.mp3");
      recordedAudioRef.current = audio;
      audio.onended = () => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); } };
      audio.onerror = () => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); speakBrowserVoice(); } };
      setSpeaking(true);
      void audio.play().catch(() => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); speakBrowserVoice(); } });
      return;
    }
    if (["/historias-biblicas", "/historias-do-dia"].includes(location.pathname) || location.pathname === "/login" || location.pathname === "/" || location.pathname === "/biblia" || location.pathname === "/devocionais" || location.pathname === "/pedidos-oracao" || location.pathname === "/veja" || location.pathname === "/lemosplay" || location.pathname === "/musicas" || location.pathname === "/louvores" || location.pathname === "/ouca" || location.pathname === "/atividades" || location.pathname === "/album") {
      const audioPath = ["/historias-biblicas", "/historias-do-dia"].includes(location.pathname) ? "" : location.pathname === "/" ? "/audio/lia/lia-inicio-v3.mp3" : location.pathname === "/biblia" ? "/audio/lia/lia-biblia.mp3" : location.pathname === "/devocionais" ? "/audio/lia/lia-devocional.mp3" : location.pathname === "/pedidos-oracao" ? "/audio/lia/lia-orar.mp3" : ["/veja", "/lemosplay"].includes(location.pathname) ? "/audio/lia/lia-veja.mp3" : ["/ouca", "/musicas", "/louvores"].includes(location.pathname) ? "/audio/lia/lia-ouca.mp3?v=20261207" : location.pathname === "/atividades" && currentContext === "jigsaw" ? "/audio/lia/lia-quebra-cabeca.mp3" : location.pathname === "/atividades" && currentContext === "memory" ? "/audio/lia/lia-memoria.mp3" : location.pathname === "/atividades" && currentContext === "wordbuilder" ? "/audio/lia/lia-construtor-palavras.mp3" : location.pathname === "/atividades" && (currentContext === "activity:Quiz Bíblico" || currentContext === "quiz") ? "/audio/lia/lia-quiz-biblico.mp3" : location.pathname === "/atividades" && currentContext === "activity:Quem Sou Eu? — Parte 3" ? "/audio/lia/lia-quem-sou-eu-parte-3.mp3" : location.pathname === "/atividades" ? (currentContext ? "" : "/audio/lia/lia-aprenda.mp3") : location.pathname === "/album" ? (currentContext === "album:pages" ? "/audio/lia/lia-album-vol1.mp3" : currentContext && currentContext !== "album:cover" ? "" : "/audio/lia/lia-album.mp3") : "/audio/lia/lia-login.mp3";
      if (!audioPath) { speakBrowserVoice(); return; }
      const audio = new Audio(audioPath);
      audio.loop = false;
      recordedAudioRef.current = audio;
      audio.onended = () => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); } };
      audio.onerror = () => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); if (!["/historias-biblicas", "/historias-do-dia"].includes(location.pathname)) speakBrowserVoice(); } };
      setSpeaking(true);
      audio.play().catch(() => { if (recordedAudioRef.current === audio) { recordedAudioRef.current = null; setSpeaking(false); if (!["/historias-biblicas", "/historias-do-dia"].includes(location.pathname)) speakBrowserVoice(); } });
      return;
    }
    speakBrowserVoice();
  };
  const speakBrowserVoice = () => {
    if (!("speechSynthesis" in window)) return;
    const speech = new SpeechSynthesisUtterance(cleanSpeechText(message));
    speech.lang="pt-BR"; speech.rate=0.94; speech.pitch=1.18;
    const femaleVoice = getLiaFeminineVoice(window.speechSynthesis.getVoices());
    // Nem todos os celulares disponibilizam uma voz feminina. Use a voz
    // portuguesa disponível ou a voz padrão para não deixar a LIA muda.
    const availableVoices = window.speechSynthesis.getVoices();
    const portugueseVoice = availableVoices.find((voice) => voice.lang.toLowerCase() === "pt-br")
      || availableVoices.find((voice) => voice.lang.toLowerCase().startsWith("pt"));
    if (femaleVoice || portugueseVoice) speech.voice = femaleVoice || portugueseVoice!;
    speech.onboundary=(event)=>{ if(speechRef.current===speech) setBoundaryIndex(event.charIndex); };
    speech.onend=speech.onerror=()=>{ if(speechRef.current===speech){speechRef.current=null;setSpeaking(false);} };
    speechRef.current=speech;setSpeaking(true);window.speechSynthesis.speak(speech);
  };
  useEffect(() => {
    const openFromArtwork = () => { setExpanded(true); if (!speaking && !recordedAudioRef.current && !speechRef.current) toggleSpeech(); };
    window.addEventListener("lemos:lia-open", openFromArtwork);
    return () => window.removeEventListener("lemos:lia-open", openFromArtwork);
  });
  const themedMascots = { "14bis": "lia-aviadora", train: "lia-maquinista", kart: "lia-piloto" };
  const avatar = christmasLia ? "/images/mascotes-tematicas/lia-natal.webp" : activeTheme ? `/images/mascotes-tematicas/${themedMascots[activeTheme]}.webp` : liaForPages;
  const liaVisible = useIconVisible("lia");
  const liaPosition = location.pathname === "/atividades"
    ? "bottom-[calc(78px+env(safe-area-inset-bottom,0px))] top-auto"
    : persistentHelp
      ? "bottom-[calc(90px+env(safe-area-inset-bottom,0px))]"
      : "bottom-[calc(77px+env(safe-area-inset-bottom,0px))]";

  // O álbum depende da LIA para explicar pacotinhos e figurinhas.
  if (!docked && !onHome && !["/login","/login-sms"].includes(location.pathname)) return null;
  if (!docked && !liaVisible && !persistentHelp) return null;
  if (docked) return <div data-lemos-lia="" className="relative flex min-w-0 flex-1 items-center justify-center">
    <button type="button" aria-label={speaking?"Parar locução da LIA":"Ouvir a LIA"} onClick={()=>{setExpanded(!speaking);toggleSpeech();}} className="flex h-full w-full flex-col items-center justify-center text-amber-100">
      <img src={avatar} alt="LIA" className="h-11 w-12 object-contain" onError={e=>{if(!e.currentTarget.src.endsWith(liaFallback))e.currentTarget.src=liaFallback;}}/>
      <span className="text-[10px] font-bold">{speaking?"Parar":"LIA"}</span>
    </button>
    {expanded&&<div role="dialog" aria-label="Orientação da LIA" className="absolute bottom-full left-0 mb-2 w-[min(300px,85vw)] rounded-2xl border-2 border-amber-400 bg-white p-3 text-slate-900 shadow-xl"><button type="button" aria-label="Fechar ajuda" className="float-right p-1" onClick={()=>{setExpanded(false);if(speaking)toggleSpeech();}}><X size={20}/></button><p className="max-h-[35dvh] overflow-y-auto whitespace-pre-line text-sm font-semibold">{highlighted.map(part=><span key={part.key} className={part.highlighted?"text-amber-700 font-bold":""}>{part.text}</span>)}</p></div>}
  </div>;

  if (!expanded) {
    return (
      <div ref={rootRef} style={floatingStyle} data-lemos-lia="" className={`fixed z-[9998] flex flex-col items-center gap-2 ${compactLia ? "left-0 sm:left-1" : "left-0 sm:left-1"} ${liaPosition}`}>
      <Button variant="ghost"
        {...dragProps}
        
        onClick={() => { setExpanded(true); if (!speaking) toggleSpeech(); }}
        aria-label="Falar com a LIA, sua ajudante"
        title="Toque para falar ou arraste para mover a LIA"
        className="touch-none cursor-grab active:cursor-grabbing h-auto flex flex-col items-center gap-1 !bg-transparent !border-0 !shadow-none hover:!bg-transparent transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:ring-4 focus-visible:ring-yellow-400"
      >
        <span className={`${liaSize} relative block animate-[liaFloat_3.4s_ease-in-out_infinite] drop-shadow-[0_0_12px_rgba(255,215,70,.95)]`}>
          <img src={avatar} alt="LIA" className="w-full h-full object-contain object-bottom" draggable={false} loading="eager" decoding="async" onError={(e) => { if (e.currentTarget.src.includes("/mascotes-tematicas/")) e.currentTarget.src = liaForPages; else if (e.currentTarget.src.endsWith("lia-paginas.webp")) e.currentTarget.src = liaFallback; }} />
          
        </span>
        <span className={"sr-only"}>
          Oi, sou a LIA
        </span>
      </Button>
      
        <style>{`@keyframes liaFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }`}</style>
      </div>
    );
  }

  return (
    <div ref={rootRef} style={floatingStyle} data-lemos-lia="" 
      className={`fixed z-[9998] flex flex-col items-start gap-1 ${compactLia ? "left-0 sm:left-1" : "left-0 sm:left-1"} ${liaPosition}`}>
      {/* Balão de fala padrão da LIA: branco, borda dourada e ponta voltada à mascote. */}
      <div role="dialog" aria-label="Ajuda da LIA" style={position ? {position:"fixed",left:Math.max(8,Math.min(position.x,window.innerWidth-Math.min(320,window.innerWidth-54)-8)),top:position.y>window.innerHeight/2?Math.max(8,position.y-Math.min(window.innerHeight*.42,300)-12):Math.min(window.innerHeight- Math.min(window.innerHeight*.42,300)-8,position.y+(rootRef.current?.offsetHeight || 170)),bottom:"auto"} : undefined} className={`pointer-events-auto absolute left-[38px] bottom-[calc(100%-12px)] z-[9999] w-[min(320px,calc(100vw-54px))] max-h-[min(42dvh,300px)] break-words rounded-[26px] border-[3px] border-amber-400 bg-white/95 p-3 text-slate-900 shadow-[0_5px_22px_rgba(115,66,0,.35)]`}>
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-[15px] left-[27px] h-[26px] w-[26px] rotate-45 border-b-[3px] border-r-[3px] border-amber-400 bg-white" />
        <div className="relative flex items-center justify-end gap-2 border-b border-amber-200 pb-2">
          <div className="flex items-center gap-1">
            <button type="button" onClick={toggleSpeech} aria-label={speaking ? "Parar leitura" : "Ouvir orientação da página"} className="rounded-full bg-green-700 p-2 text-white hover:bg-green-600">{speaking ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
            <button type="button" onClick={() => { setExpanded(false); recordedAudioRef.current?.pause(); recordedAudioRef.current=null; window.speechSynthesis?.cancel(); speechRef.current=null; setSpeaking(false); }} aria-label="Fechar ajuda" className="rounded-full bg-amber-100 p-2 text-amber-950 hover:bg-amber-200"><X size={20} /></button>
          </div>
        </div>
        <p className="relative mt-3 max-h-[calc(min(42dvh,300px)-90px)] overflow-y-auto overscroll-contain whitespace-pre-line text-[17px] font-semibold leading-[1.8] tracking-[0.01em] text-slate-900">{highlighted.map(part => <span key={part.key} className={part.highlighted ? "font-extrabold text-[#b8860b]" : ""}>{part.text}</span>)}{!speaking && <span className="mt-3 block border-t border-amber-200 pt-2 text-sm text-amber-900">{encouragement(location.pathname)}{location.pathname==="/" && <span className="mt-2 block"><strong>Palavra do dia · {messageForDay().reference}</strong><span className="block">{messageForDay().message}</span><span className="mt-1 block">{messageForDay().action}</span></span>}</span>}</p>
      </div>

      <div className="flex flex-col items-center gap-2">
      <Button variant="ghost"
        {...dragProps}
        onClick={() => { if (!recordedAudioRef.current && !speechRef.current && !speaking) toggleSpeech(); }}
        aria-label="Ouvir a LIA"
        title="Toque para ouvir a LIA"
        className="touch-none cursor-grab active:cursor-grabbing pointer-events-auto h-auto flex-col !bg-transparent !border-0 !shadow-none hover:!bg-transparent transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:ring-4 focus-visible:ring-yellow-400"
      >
        <span className={`${liaSize} relative block animate-[liaFloat_3.4s_ease-in-out_infinite]`}>
        <img
          src={avatar}
          decoding="async"
          alt="LIA, a mascote que ajuda você a navegar"
          className="w-full h-full object-contain object-bottom drop-shadow-[0_0_12px_rgba(255,215,70,.95)] select-none"
          onError={(e) => { if (e.currentTarget.src.includes("/mascotes-tematicas/")) e.currentTarget.src = liaForPages; else if (e.currentTarget.src.endsWith("lia-paginas.webp")) e.currentTarget.src = liaFallback; }}
          draggable={false}
        />
        
        </span>
        <span className={"sr-only"}>
          Oi, sou a LIA
        </span>
      </Button>
      
      </div>

      <style>{`
        @keyframes liaFloat {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}
