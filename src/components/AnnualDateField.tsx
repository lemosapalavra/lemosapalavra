import {daysInAnnualMonth,monthDay} from "@/lib/annualEvents";
const months=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const pad=(n:number)=>String(n).padStart(2,"0");
export default function AnnualDateField({label,value,onChange}:{label:string;value:string;onChange:(value:string)=>void}){
 const date=monthDay(value), month=date?Number(date.slice(0,2)):0, day=date?Number(date.slice(3)):1;
 return <fieldset className="min-w-0 space-y-1"><legend className="text-xs font-medium">{label}</legend><div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2">
 <select aria-label={label+" — dia"} disabled={!month} className="min-w-0 w-full rounded border bg-white p-2 text-sm" value={month?pad(day):""} onChange={e=>onChange(pad(month)+"-"+e.target.value)}>{!month&&<option value="">Dia</option>}{Array.from({length:daysInAnnualMonth(month)},(_,i)=><option key={i+1} value={pad(i+1)}>{pad(i+1)}</option>)}</select>
 <select aria-label={label+" — mês"} className="min-w-0 w-full rounded border bg-white p-2 text-sm" value={month?pad(month):""} onChange={e=>{const m=Number(e.target.value);onChange(m?pad(m)+"-"+pad(Math.min(day,daysInAnnualMonth(m))):"");}}><option value="">Mês</option>{months.map((name,i)=><option key={name} value={pad(i+1)}>{name}</option>)}</select>
 </div></fieldset>;
}
