export type FestiveDate = {date:Date;title:string;mobile:boolean};
const fixedDates: [number,number,string][] = [[1,1,"Ano Novo"],[1,6,"Dia de Reis"],[3,8,"Dia da Mulher"],[4,18,"Dia Nacional do Livro Infantil"],[4,21,"Tiradentes"],[5,1,"Dia do Trabalho"],[5,15,"Dia Internacional da Família"],[6,12,"Dia dos Namorados"],[6,24,"São João"],[7,9,"Revolução Constitucionalista — SP"],[7,20,"Dia do Amigo"],[7,26,"Dia dos Avós"],[8,15,"Aniversário de Sorocaba"],[9,7,"Independência do Brasil"],[9,21,"Dia da Árvore"],[10,12,"Dia das Crianças"],[10,15,"Dia dos Professores"],[10,31,"Reforma Protestante"],[11,2,"Finados"],[11,15,"Proclamação da República"],[11,20,"Consciência Negra"],[11,30,"Dia Nacional do Evangélico"],[12,8,"Dia da Família"],[12,24,"Véspera de Natal"],[12,25,"Natal — Nascimento de Jesus"],[12,31,"Véspera de Ano Novo"]];
const utcDate=(year:number,month:number,day:number)=>new Date(Date.UTC(year,month-1,day));
// Computus gregoriano: domingo de Páscoa.
export function easterDate(year:number):Date {
 const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4;
 const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30;
 const i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
 const n=h+l-7*m+114;
 return utcDate(year,Math.floor(n/31),n%31+1);
}
function nthSunday(year:number,month:number,n:number){
 const first=utcDate(year,month,1);
 return utcDate(year,month,1+(7-first.getUTCDay())%7+7*(n-1));
}
export function festiveCalendar(year:number):FestiveDate[]{
 const easter=easterDate(year);
 const offset=(days:number)=>new Date(easter.getTime()+days*86400000);
 return [
 ...fixedDates.map(([month,day,title])=>({date:utcDate(year,month,day),title,mobile:false})),
 ...([[-47,"Carnaval"],[-46,"Quarta-feira de Cinzas"],[-7,"Domingo de Ramos"],[-2,"Sexta-feira Santa"],[0,"Páscoa"],[49,"Pentecostes"],[60,"Corpus Christi"]] as [number,string][]).map(([days,title])=>({date:offset(days),title,mobile:true})),
 {date:nthSunday(year,5,2),title:"Dia das Mães",mobile:true},
 {date:nthSunday(year,8,2),title:"Dia dos Pais",mobile:true},
 {date:nthSunday(year,12,2),title:"Dia da Bíblia",mobile:true}
 ].sort((a,b)=>a.date.getTime()-b.date.getTime() || a.title.localeCompare(b.title,"pt-BR"));
}
