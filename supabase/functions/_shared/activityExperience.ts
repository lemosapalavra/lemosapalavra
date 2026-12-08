type Activity = { title: string; kind: "vf" | "character" | "quiz" | "memory"; questions?: { text: string; answer: string; options?: string[] }[]; cards?: string[]; verse: string };
const vf = (title: string, verse: string, statements: [string, boolean][]): Activity => ({title, kind:"vf",verse,questions:statements.map(([text,answer])=>({text,answer:answer?"V":"F",options:["V","F"]}))});
const who = (title: string, verse: string, answers: [string,string][], names:string[]):Activity => ({title,kind:"character",verse,questions:answers.map(([text,answer])=>({text,answer,options:names}))});
const quiz = (title:string,verse:string,items:[string,string,string[]][]):Activity=>({title,kind:"quiz",verse,questions:items.map(([text,answer,options])=>({text,answer,options}))});
export const activities:Activity[] = [
vf("Davi e Golias","1 Samuel 17:32–50",[
["Davi confiava que Deus o ajudaria.",true],["Davi decidiu lutar usando a armadura de Saul.",false],["Davi escolheu cinco pedras lisas no riacho.",true],["Golias era um soldado do exército de Israel.",false],["Davi enfrentou Golias com uma funda.",true],["Davi venceu Golias confiando em Deus.",true]]),
vf("Jesus Acalma a Tempestade","Marcos 4:35–41",[
["Jesus e os discípulos entraram em um barco.",true],["Um forte vendaval começou durante a viagem.",true],["Jesus estava acordado e dirigia o barco.",false],["Os discípulos acordaram Jesus e pediram ajuda.",true],["Jesus repreendeu o vento, e tudo ficou calmo.",true],["Os discípulos acalmaram a tempestade sozinhos.",false]]),
vf("Zaqueu Encontra Jesus","Lucas 19:1–10",[
["Zaqueu morava na cidade de Jericó.",true],["Zaqueu trabalhava como pescador.",false],["Zaqueu era de pequena estatura.",true],["Zaqueu subiu em uma árvore para ver Jesus.",true],["Jesus ignorou Zaqueu e continuou andando.",false],["Zaqueu recebeu Jesus com alegria.",true]]),
vf("O Bom Samaritano","Lucas 10:30–37",[
["Um homem viajava de Jerusalém para Jericó.",true],["Os assaltantes tiraram os seus pertences e o feriram.",true],["O sacerdote parou e cuidou do homem.",false],["O levita levou o homem para uma hospedaria.",false],["O samaritano teve compaixão do homem.",true],["O samaritano cuidou dele e o levou para uma hospedaria.",true]]),
{title:"Memória: Noé e os Animais",kind:"memory",verse:"Gênesis 6:19–22",cards:["LEÃO","ELEFANTE","GIRAFA","POMBA","OVELHA","ZEBRA"]},
{title:"Memória: Símbolos Bíblicos",kind:"memory",verse:"Histórias bíblicas",cards:["ARCA","LEÃO","ESTRELA","FUNDA","GRANDE PEIXE","TÁBUAS"]},
who("Quem Sou Eu? — Parte 1","Personagens bíblicos",[
["Construí uma grande arca e recebi os animais.","NOÉ"],["Deus me usou para abrir um caminho pelo mar.","MOISÉS"],["Enfrentei um gigante usando uma funda e uma pedra.","DAVI"],["Confiei em Deus dentro de uma cova com leões.","DANIEL"],["Estive dentro de um grande peixe e depois fui a Nínive.","JONAS"],["Subi em uma árvore porque queria ver Jesus.","ZAQUEU"]],["JONAS","DAVI","ZAQUEU","NOÉ","DANIEL","MOISÉS"]),
who("Quem Sou Eu? — Parte 2","Personagens bíblicos",[
["Deixei a minha terra e segui para onde Deus me mostrou.","ABRAÃO"],["Deus me ajudou a interpretar sonhos no Egito.","JOSÉ"],["Fiquei conhecido por minha grande força e meu cabelo comprido.","SANSÃO"],["Tornei-me rainha e agi com coragem para ajudar o meu povo.","ESTER"],["Eu era pescador e caminhei sobre as águas em direção a Jesus.","PEDRO"],["Encontrei Jesus em uma viagem perto de Damasco.","PAULO"]],["PEDRO","ESTER","JOSÉ","PAULO","ABRAÃO","SANSÃO"]),
who("Quem Sou Eu? — Parte 3","Personagens bíblicos",[
["Liderei o povo ao redor de Jericó até as muralhas caírem.","JOSUÉ"],["Deus me escolheu para vencer com apenas trezentos homens.","GIDEÃO"],["Ainda menino, ouvi Deus chamar o meu nome durante a noite.","SAMUEL"],["Pedi sabedoria a Deus para governar o povo.","SALOMÃO"],["Escolhi permanecer com Noemi e acompanhar o seu povo.","RUTE"],["Vi Jesus ressuscitado e contei a notícia aos discípulos.","MARIA MADALENA"]],["RUTE","SAMUEL","JOSUÉ","MARIA MADALENA","GIDEÃO","SALOMÃO"]),
who("Quem Sou Eu? — Parte 4","Personagens bíblicos",[
["Orei, e Deus enviou fogo sobre o altar.","ELIAS"],["Deus me usou para multiplicar o azeite de uma viúva.","ELISEU"],["Liderei a reconstrução dos muros de Jerusalém.","NEEMIAS"],["Fui profetisa e liderei o povo de Israel.","DÉBORA"],["Batizei Jesus nas águas do rio Jordão.","JOÃO BATISTA"],["Jesus chamou o meu nome, e eu saí do sepulcro.","LÁZARO"]],["DÉBORA","LÁZARO","ELISEU","JOÃO BATISTA","NEEMIAS","ELIAS"]),
vf("A Coragem da Rainha Ester","Ester 4:15–17 e 5:1–3",[
["Ester era uma rainha.",true],["Ester pediu que o povo jejuasse por três dias.",true],["Ester decidiu que nunca iria falar com o rei.",false],["Ester entrou no pátio do rei mesmo sem ter sido chamada.",true],["O rei ficou zangado e mandou Ester embora.",false],["O rei recebeu Ester e estendeu o cetro de ouro.",true]]),
vf("Daniel na Cova dos Leões","Daniel 6:10–23",[
["Daniel continuou orando a Deus.",true],["Daniel foi lançado em uma fornalha de fogo.",false],["Os leões feriram Daniel.",false],["Deus enviou um anjo e fechou a boca dos leões.",true],["O rei foi depressa à cova logo pela manhã.",true],["Daniel saiu da cova sem nenhum ferimento.",true]]),
quiz("Quiz: Noé e a Arca","Gênesis 6:13–22; 8:15–22; 9:12–17",[
["Quem recebeu de Deus a ordem para construir a arca?","Noé",["Moisés","Noé","Davi"]],["O que Deus mandou Noé construir?","Uma arca",["Uma arca","Um palácio","Uma torre"]],["Quem entrou na arca com Noé?","Sua família e os animais",["Sua família e os animais","Apenas os animais","Somente os reis"]],["Qual sinal Deus colocou nas nuvens?","Um arco-íris",["Uma estrela","Um arco-íris","Uma lua"]],["O que Noé fez quando Deus lhe deu as instruções?","Obedeceu",["Obedeceu","Esqueceu","Fugiu"]]]),
quiz("Quiz: Jesus Alimenta a Multidão","João 6:1–13",[
["Quem tinha os pães e os peixes?","Um rapaz",["Um rapaz","Um soldado","Um rei"]],["Quantos pães o rapaz tinha?","Cinco",["Dois","Cinco","Doze"]],["Quantos peixes havia?","Dois",["Dois","Cinco","Sete"]],["Onde o povo se sentou?","Na grama",["Na areia","Na grama","Em cadeiras"]],["Quantos cestos foram preenchidos com as sobras?","Doze",["Cinco","Dez","Doze"]]]),
quiz("Quiz: Jonas e o Grande Peixe","Jonas 1–3",[
["Para qual cidade Deus mandou Jonas ir?","Nínive",["Belém","Nínive","Jericó"]],["Em que Jonas embarcou ao tentar fugir?","Em um barco de pesca",["Em um carro","Em uma carruagem","Em um barco de pesca"]],["O que aconteceu durante a viagem?","Veio uma tempestade",["Caiu neve","Veio uma tempestade","Surgiu um arco-íris"]],["O que engoliu Jonas?","Um grande peixe",["Um grande peixe","Um leão","Uma águia"]],["Quanto tempo Jonas ficou no ventre do peixe?","Três dias e três noites",["Um dia","Três dias e três noites","Sete dias"]]]),
quiz("Quiz: Jesus Acalma a Tempestade","Marcos 4:35–41",[
["Onde Jesus e os discípulos estavam?","Em um barco",["Em um barco","Em uma casa","Em uma carruagem"]],["O que surgiu durante a travessia?","Um vendaval",["Um vendaval","Um arco-íris","Uma estrela"]],["O que Jesus estava fazendo?","Dormindo",["Pescando","Dormindo","Remando"]],["O que os discípulos fizeram?","Acordaram Jesus",["Acordaram Jesus","Voltaram a dormir","Saíram do barco"]],["O que aconteceu quando Jesus falou?","Tudo ficou calmo",["Tudo ficou calmo","A chuva aumentou","O barco afundou"]]])
,
quiz("Quiz: O Nascimento de Jesus","Lucas 2:1–20",[
["Em qual cidade Jesus nasceu?","Belém",["Nazaré","Belém","Jericó"]],["Onde Maria colocou o bebê Jesus?","Numa manjedoura",["Num trono","Numa manjedoura","Num barco"]],["Quem recebeu a notícia dos anjos?","Os pastores",["Os soldados","Os pastores","Os comerciantes"]]]),
vf("Moisés e o Mar Vermelho","Êxodo 14:13–31",[
["Deus abriu um caminho pelo mar para o povo passar.",true],["Moisés construiu uma ponte de madeira.",false],["O povo atravessou o mar em terra seca.",true],["Deus abandonou o povo durante a travessia.",false]]),
quiz("Quiz: A Ovelha Perdida","Lucas 15:3–7",[
["Quantas ovelhas o pastor tinha?","Cem",["Dez","Cem","Doze"]],["Quantas ovelhas se perderam?","Uma",["Uma","Cinco","Dez"]],["O que o pastor fez ao encontrá-la?","Alegrou-se",["Alegrou-se","Escondeu-se","Foi embora"]]]),
vf("A Fé de Abraão","Gênesis 12:1–9",[
["Deus chamou Abraão para sair de sua terra.",true],["Abraão desobedeceu e nunca viajou.",false],["Abraão confiou na promessa de Deus.",true],["Deus prometeu abençoar Abraão.",true]]),
quiz("Quiz: Jesus e as Crianças","Marcos 10:13–16",[
["Quem foi levado até Jesus?","As crianças",["Os soldados","As crianças","Os comerciantes"]],["Como Jesus recebeu as crianças?","Com carinho",["Com carinho","Com desprezo","Com medo"]],["O que Jesus fez pelas crianças?","Abençoou-as",["Abençoou-as","Ignorou-as","Mandou-as embora"]]])
];

export const EXPERIENCE_POLICY = Object.freeze({ mainQuiz:50, character:20, vf:20, quiz:20, verse:20, wordbuilder:20, memory:20, jigsaw:20 });
const ids = ["davi-golias","tempestade-vf","zaqueu","samaritano",null,null,"quem-sou-eu-1","quem-sou-eu-2","quem-sou-eu-3","quem-sou-eu-4","ester","daniel","noe-quiz","multidao-quiz","jonas-quiz","tempestade-quiz","nascimento-quiz","mar-vermelho","ovelha-quiz","abraao","criancas-quiz"] as const;
/** Pure server-side validation. No database writes. Stable IDs must not be reused. */
export function verifyActivity(id: unknown, submitted: unknown) {
  if (typeof id !== "string" || !Array.isArray(submitted)) return null;
  const fixed = id === "complete-versiculo" ? ["Pastor","palavra","fortalece","amor","terra"] : id === "construtor-palavras" ? ["NOÉ","DAVI","DANIEL","MOISÉS","JESUS"] : null;
  if (fixed) {
    if (submitted.length !== fixed.length || !fixed.every((answer,i)=>submitted[i]===answer)) return null;
    return {activityKey:"aprenda:"+id, completionKey:"v1", points:20};
  }
  const index = ids.findIndex(key => key === id);
  const activity = activities[index];
  if (!activity || activity.kind === "memory" || !activity.questions?.length) return null;
  if (submitted.length !== activity.questions.length || !activity.questions.every((q,i)=>typeof submitted[i]==="string" && submitted[i]===q.answer)) return null;
  return {activityKey:"aprenda:"+id, completionKey:"v1", points:EXPERIENCE_POLICY[activity.kind]};
}
