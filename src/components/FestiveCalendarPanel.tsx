import {useMemo,useState} from "react";
import {festiveCalendar} from "@/lib/festiveCalendar";
const months=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const weekday=new Intl.DateTimeFormat("pt-BR",{weekday:"long",timeZone:"UTC"});
const initialYear=Math.max(2027,new Date().getFullYear());
const pad=(n:number)=>String(n).padStart(2,"0");
export default function FestiveCalendarPanel(){
 const [year,setYear]=useState(initialYear);
 const [month,setMonth]=useState(0);
 const dates=useMemo(()=>festiveCalendar(year),[year]);
 const visible=dates.filter(event=>!month||event.date.getUTCMonth()+1===month);
 return <section aria-label="Calendário festivo" className="rounded-xl border border-amber-300 bg-white text-amber-950 p-3 sm:p-4 mt-4 space-y-3">
 <div className="flex flex-wrap items-center justify-between gap-2">
 <h3 className="text-lg font-bold">Calendário festivo</h3>
 <div className="flex flex-wrap items-center gap-2">
 <label className="text-xs font-semibold">Ano <select aria-label="Ano do calendário" value={year} onChange={e=>setYear(Number(e.target.value))} className="rounded-lg border border-amber-300 bg-white p-2 text-sm">{Array.from({length:21},(_,i)=>initialYear-1+i).map(y=><option key={y} value={y}>{y}</option>)}</select></label>
 <label className="text-xs font-semibold">Mês <select aria-label="Mês do calendário" value={month} onChange={e=>setMonth(Number(e.target.value))} className="rounded-lg border border-amber-300 bg-white p-2 text-sm"><option value={0}>Todos</option>{months.map((name,i)=><option key={name} value={i+1}>{name}</option>)}</select></label>
 </div></div>
 <p className="text-xs text-amber-800">Datas móveis recalculadas conforme o ano selecionado. Use o calendário como referência ao programar os temas acima; nenhuma animação é ativada automaticamente por esta lista.</p>
 <div className="overflow-x-auto rounded-lg border border-amber-200"><table className="w-full min-w-[300px] text-left text-xs sm:text-sm">
 <thead className="bg-amber-100"><tr><th scope="col" className="px-2 py-2 whitespace-nowrap">Data</th><th scope="col" className="px-2 py-2">Mês</th><th scope="col" className="px-2 py-2">Dia da semana</th><th scope="col" className="px-2 py-2">Comemoração</th></tr></thead>
 <tbody>{visible.map(({date,title,mobile})=><tr key={title} className="border-t border-amber-100 even:bg-amber-50/60"><td className="px-2 py-2 font-semibold whitespace-nowrap">{pad(date.getUTCDate())}/{pad(date.getUTCMonth()+1)}</td><td className="px-2 py-2">{months[date.getUTCMonth()]}</td><td className="px-2 py-2 capitalize">{weekday.format(date)}</td><td className="px-2 py-2 font-medium">{title}{mobile&&<span className="block text-[10px] font-normal text-amber-800">Data móvel</span>}</td></tr>)}</tbody>
 </table></div>
 </section>;
}
