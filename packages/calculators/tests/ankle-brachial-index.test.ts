import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type AnkleBrachialIndexInput } from "../src/ankle-brachial-index";

const BASE: AnkleBrachialIndexInput = {
  "ankleSystolic": 120,
  "brachialSystolic": 120
};

const run = (over: Partial<AnkleBrachialIndexInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("ankle-brachial-index calculator", () => {
  it("case 1: score 1 is ABI_NORMAL", () => {
    expect(run({})).toEqual({ score: 1, code: "ABI_NORMAL" });
  });

  it("case 2: score 0.7 is ABI_ABNORMAL", () => {
    expect(run({"ankleSystolic": 84})).toEqual({ score: 0.7, code: "ABI_ABNORMAL" });
  });

  it("case 3: score 0.95 is ABI_BORDERLINE", () => {
    expect(run({"ankleSystolic": 114})).toEqual({ score: 0.95, code: "ABI_BORDERLINE" });
  });

  it("case 4: score 1.5 is ABI_NONCOMPRESSIBLE", () => {
    expect(run({"ankleSystolic": 180})).toEqual({ score: 1.5, code: "ABI_NONCOMPRESSIBLE" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(0.9).recommendationCode).toBe("ABI_ABNORMAL");
    expect(interpret(0.91).recommendationCode).toBe("ABI_BORDERLINE");
    expect(interpret(0.99).recommendationCode).toBe("ABI_BORDERLINE");
    expect(interpret(1.0).recommendationCode).toBe("ABI_NORMAL");
    expect(interpret(1.4).recommendationCode).toBe("ABI_NORMAL");
    expect(interpret(1.41).recommendationCode).toBe("ABI_NONCOMPRESSIBLE");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("ankle-brachial-index");
    expect(calculator.specialty).toBe("cardiology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 7 });
    expect(calculator.references[0].pmid).toBe("23159553");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
