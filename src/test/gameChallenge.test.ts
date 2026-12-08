import {describe,it,expect} from "vitest";
import {issueChallenge,verifyChallenge} from "../../supabase/functions/_shared/gameChallenge";
describe("Desafio assinado",()=>{
 it("valida solução e rejeita outra conta ou adulteração",async()=>{
  const c=await issueChallenge("user-a","memory","test-secret");
  const moves=Array.from({length:6},(_,i)=>c.board.flatMap((v,j)=>v===i?[j]:[]));
  expect(await verifyChallenge("user-a",c.payload,c.signature,moves,"test-secret")).toEqual({activityKey:"aprenda:memory",completionKey:"v1",points:20});
  expect(await verifyChallenge("user-b",c.payload,c.signature,moves,"test-secret")).toBeNull();
  expect(await verifyChallenge("user-a",c.payload+" ",c.signature,moves,"test-secret")).toBeNull();
  expect(await verifyChallenge("user-a",c.payload,c.signature,moves.slice(1),"test-secret")).toBeNull();
 });
});
