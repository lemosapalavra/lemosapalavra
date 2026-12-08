export const dailyMessages = [
 {reference:"Salmo 23:1",message:"Deus cuida de nós como um pastor cuida de suas ovelhas.",action:"Agradeça a Deus por alguém que cuida de você."},
 {reference:"1 João 4:8",message:"Deus é amor.",action:"Demonstre carinho a alguém hoje."},
 {reference:"Salmo 119:105",message:"A Palavra de Deus ilumina nosso caminho.",action:"Leia uma passagem bíblica com sua família."},
 {reference:"Efésios 4:32",message:"Podemos ser bondosos e perdoar uns aos outros.",action:"Pratique um gesto de bondade."},
 {reference:"Filipenses 4:13",message:"Cristo nos fortalece.",action:"Ore quando precisar de coragem."},
 {reference:"Mateus 19:14",message:"Jesus acolhe as crianças.",action:"Converse com Jesus em oração."},
 {reference:"Salmo 100:2",message:"Podemos servir ao Senhor com alegria.",action:"Cante um louvor com sua família."},
] as const;
export function messageForDay(date=new Date()){
 const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
 return dailyMessages[((day%dailyMessages.length)+dailyMessages.length)%dailyMessages.length];
}
export function encouragement(path:string){
 if(path==="/atividades")return "Cada tentativa ensina algo novo. Aprenda com alegria!";
 if(path==="/album")return "Cada história nos ajuda a conhecer melhor a Palavra de Deus.";
 if(path==="/biblia"||path==="/devocionais")return "Que a Palavra de Deus ilumine seu coração!";
 if(["/musicas","/louvores","/ouca"].includes(path))return "Cante com alegria e gratidão!";
 return "Você é muito especial. Que Deus abençoe seu dia!";
}
