import {describe,it,expect} from "vitest";
import {verifyGame} from "../../supabase/functions/_shared/gameExperience";
describe("Verificação dos jogos",()=>{
 const deck=[0,1,2,3,4,5,0,1,2,3,4,5];
 const pairs=Array.from({length:6},(_,i)=>[i,i+6]);
 it("confere seis pares",()=>{expect(verifyGame("memory",deck,pairs)).toBe(true);expect(verifyGame("memory",deck,pairs.slice(1))).toBe(false);});
 it("rejeita pares repetidos e baralho inválido",()=>{expect(verifyGame("memory",deck,[...pairs,pairs[0]])).toBe(false);expect(verifyGame("memory",Array(12).fill(0),pairs)).toBe(false);});
 it("reconstitui o quebra-cabeça",()=>{expect(verifyGame("jigsaw",[1,0,2,3,4,5,6,7,8],[[0,1]])).toBe(true);expect(verifyGame("jigsaw",[1,0,2,3,4,5,6,7,8],[[0,2]])).toBe(false);});
 it("rejeita movimentos inválidos",()=>{expect(verifyGame("jigsaw",[1,0,2,3,4,5,6,7,8],[[0,9]])).toBe(false);});
});
