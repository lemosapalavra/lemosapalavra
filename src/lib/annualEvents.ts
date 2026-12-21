/** Períodos festivos anuais, inclusivos e independentes do ano. */
const monthLengths = [31,29,31,30,31,30,31,31,30,31,30,31];
export const daysInAnnualMonth = (month: number) => monthLengths[month-1] || 0;
export function monthDay(value: string | null | undefined): string {
  const match = /^(?:\d{4}-)?(\d{2})-(\d{2})$/.exec(value||"");
  if (!match) return "";
  const m=Number(match[1]), d=Number(match[2]);
  return d>=1 && d<=daysInAnnualMonth(m) ? match[1]+"-"+match[2] : "";
}
export function annualDateInBrazil(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",month:"2-digit",day:"2-digit"}).formatToParts(now);
  return (parts.find(p=>p.type==="month")?.value||"")+"-"+(parts.find(p=>p.type==="day")?.value||"");
}
export function isAnnualPeriod(start: string | null | undefined, end: string | null | undefined, now = new Date()): boolean {
  const a=monthDay(start), b=monthDay(end), day=annualDateInBrazil(now);
  if (!a || !b) return false;
  return a<=b ? day>=a && day<=b : day>=a || day<=b;
}
/** Datas SQL continuam compatíveis com a estrutura existente; o ano é apenas uma referência técnica. */
export function annualStorageDates(start: string | null | undefined, end: string | null | undefined) {
  const a=monthDay(start), b=monthDay(end);
  const wraps=!!a && !!b && a>b;
  const startYear=wraps && b==="02-29" ? "2003" : "2000";
  const endYear=wraps ? (b==="02-29" ? "2004" : "2001") : "2000";
  return {starts:a?startYear+"-"+a:null,ends:b?endYear+"-"+b:null};
}
