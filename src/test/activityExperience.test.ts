import { describe, it, expect } from "vitest";
import { activities, verifyActivity, EXPERIENCE_POLICY } from "../../supabase/functions/_shared/activityExperience";
describe("Experiência verificada", () => {
  it("preserva os valores aprovados", () => {
    expect(EXPERIENCE_POLICY.mainQuiz).toBe(50);
    expect(Object.values(EXPERIENCE_POLICY).filter(x=>x===20)).toHaveLength(7);
  });
  it("valida respostas completas de Quem Sou Eu", () => {
    expect(verifyActivity("quem-sou-eu-1",activities[6].questions!.map(q=>q.answer))).toEqual({activityKey:"aprenda:quem-sou-eu-1",completionKey:"v1",points:20});
  });
  it("rejeita respostas incompletas ou erradas", () => {
    expect(verifyActivity("davi-golias",["V"])).toBeNull();
    expect(verifyActivity("davi-golias",["F","F","V","F","V","V"])).toBeNull();
  });
  it("rejeita jogos ainda sem verificação e pontuação declarada", () => {
    expect(verifyActivity("memory",[])).toBeNull();
    expect(verifyActivity("davi-golias",{points:20,completed:true})).toBeNull();
  });
});

describe("Versículos e palavras",()=>{
 for(const [id,answers] of [["complete-versiculo",["Pastor","palavra","fortalece","amor","terra"]],["construtor-palavras",["NOÉ","DAVI","DANIEL","MOISÉS","JESUS"]]] as const){
  it("valida "+id,()=>{
   expect(verifyActivity(id,[...answers])?.points).toBe(20);
   expect(verifyActivity(id,answers.slice(1))).toBeNull();
   expect(verifyActivity(id,[...answers].reverse())).toBeNull();
  });
 }
});
