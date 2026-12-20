import { describe, expect, it } from "vitest";
import { liaActiveWord, liaWordWeights } from "./useLiaHighlight";

describe("acompanhamento das locuções da LIA", () => {
  it("segue o tempo real do áudio, inclusive ao avançar ou voltar", () => {
    const weights = liaWordWeights("Oi amor Deus");
    expect(liaActiveWord(weights, 0, 9)).toBe(0);
    expect(liaActiveWord(weights, 3.5, 9)).toBe(1);
    expect(liaActiveWord(weights, 8.9, 9)).toBe(2);
    expect(liaActiveWord(weights, 1, 9)).toBe(0);
  });
  it("não destaca palavras quando não há duração válida ou após terminar", () => {
    expect(liaActiveWord([1], 0, NaN)).toBe(-1);
    expect(liaActiveWord([1], 5, 5)).toBe(-1);
    expect(liaActiveWord([], 0, 5)).toBe(-1);
  });
  it("preserva a quantidade de palavras e dá mais tempo às palavras longas e pausas", () => {
    const weights = liaWordWeights("Oi!\n\nMaravilhoso, Deus");
    expect(weights).toHaveLength(3);
    expect(weights[1]).toBeGreaterThan(weights[2]);
    expect(weights[0]).toBeGreaterThan(weights[2]);
  });
});
