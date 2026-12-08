import { describe, it, expect } from "vitest";
import { STATUS, MATERIAIS, statusForPoints, rewardState } from "./tesourosDaPalavra";
describe("Tesouros da Palavra", () => {
  for (const [i, level] of STATUS.entries()) {
    it("reconhece " + level.name + " no limite correto", () => {
      expect(statusForPoints(level.min).id).toBe(level.id);
      if (i > 0) expect(statusForPoints(level.min - 1).id).toBe(STATUS[i-1].id);
    });
  }
  it("não libera materiais sem pontuação confirmada", () => {
    expect(rewardState(null, MATERIAIS[0])).toBe("unknown");
    expect(rewardState(99, MATERIAIS[1])).toBe("locked");
    expect(rewardState(1500, MATERIAIS[5])).toBe("preparing");
  });
  it("exige caminho válido e nível suficiente", () => {
    const material = {...MATERIAIS[1], url:"/premios/atividade.pdf"};
    expect(rewardState(100, material)).toBe("available");
    expect(rewardState(99, material)).toBe("locked");
    expect(rewardState(100, {...material,url:"/premios/../outro.pdf"})).toBe("preparing");
  });
});
