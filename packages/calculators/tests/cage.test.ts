import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type CageInput } from "../src/cage";

const BASE: CageInput = {
  "cutDown": false,
  "annoyed": false,
  "guilty": false,
  "eyeOpener": false
};

const run = (over: Partial<CageInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("cage calculator", () => {
  it("case 1: score 0 is CAGE_NEGATIVE", () => {
    expect(run({})).toEqual({ score: 0, code: "CAGE_NEGATIVE" });
  });

  it("case 2: score 1 is CAGE_NEGATIVE", () => {
    expect(run({"guilty": true})).toEqual({ score: 1, code: "CAGE_NEGATIVE" });
  });

  it("case 3: score 2 is CAGE_POSITIVE", () => {
    expect(run({"cutDown": true, "annoyed": true})).toEqual({ score: 2, code: "CAGE_POSITIVE" });
  });

  it("case 4: score 4 is CAGE_POSITIVE", () => {
    expect(run({"cutDown": true, "annoyed": true, "guilty": true, "eyeOpener": true})).toEqual({ score: 4, code: "CAGE_POSITIVE" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(1).recommendationCode).toBe("CAGE_NEGATIVE");
    expect(interpret(2).recommendationCode).toBe("CAGE_POSITIVE");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("cage");
    expect(calculator.specialty).toBe("psychiatry");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 4 });
    expect(calculator.references[0].pmid).toBe("6471323");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
