import { Evaluator } from "./Evaluator";
import { describe, it, expect } from "vitest";
import { Operation } from "./Operation";
import { DivisionByZeroError } from "./DivisionByZeroError";

describe("Evaluator", () => {
  it("12 + 3 は15になる", () => {
    const evaluator = new Evaluator();
    const result = evaluator.compute(12, Operation.Add, 3);
    expect(result).toBe(15);
  });

  it("3 - 5 は-2になる", () => {
    const evaluator = new Evaluator();
    const result = evaluator.compute(3, Operation.Subtract, 5);
    expect(result).toBe(-2);
  });

  it("-3 × 4 は-12となる", () => {
    const evaluator = new Evaluator();
    const result = evaluator.compute(-3, Operation.Multiply, 4);
    expect(result).toBe(-12);
  });

  it("7 ÷ 2 は3.5となる", () => {
    const evaluator = new Evaluator();
    const result = evaluator.compute(7, Operation.Divide, 2);
    expect(result).toBe(3.5);
  });

  it("12 ÷ 0 はエラーとなる", () => {
    const evaluator = new Evaluator();
    expect(() => {
      evaluator.compute(12, Operation.Divide, 0);
    }).toThrow(DivisionByZeroError);
  });
});
