import {describe,it,expect} from "vitest";
import {messageForDay,encouragement,dailyMessages} from "@/data/encantamento";
describe("Encantamento",()=>{
 it("mantém mensagem durante o dia",()=>expect(messageForDay(new Date(2026,11,8,1))).toEqual(messageForDay(new Date(2026,11,8,23))));
 it("alterna mensagens em sete dias",()=>expect(new Set(Array.from({length:7},(_,i)=>messageForDay(new Date(2026,11,8+i)).reference)).size).toBe(dailyMessages.length));
 it("oferece incentivo contextual",()=>expect(encouragement("/atividades")).not.toBe(encouragement("/album")));
});
