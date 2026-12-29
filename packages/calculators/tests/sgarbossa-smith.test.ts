import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type SgarbossaSmithInput } from "../src/sgarbossa-smith";

const BASE: SgarbossaSmithInput = {
  "concordantElevation": false,
  "concordantDepression": false,
  "discordantRatio": false
};

const run = (over: Partial<SgarbossaSmithInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("sgarbossa-smith calculator", () => {
  it("case 1: score 0 is SGARBOSSA_SMITH_NEGATIVE", () => {
    expect(run({})).toEqual({ score: 0, code: "SGARBOSSA_SMITH_NEGATIVE" });
  });

  it("case 2: score 1 is SGARBOSSA_SMITH_POSITIVE", () => {
    expect(run({"discordantRatio": true})).toEqual({ score: 1, code: "SGARBOSSA_SMITH_POSITIVE" });
  });

  it("case 3: score 3 is SGARBOSSA_SMITH_POSITIVE", () => {
    expect(run({"concordantElevation": true, "concordantDepression": true, "discordantRatio": true})).toEqual({ score: 3, code: "SGARBOSSA_SMITH_POSITIVE" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(0).recommendationCode).toBe("SGARBOSSA_SMITH_NEGATIVE");
    expect(interpret(1).recommendationCode).toBe("SGARBOSSA_SMITH_POSITIVE");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("sgarbossa-smith");
    expect(calculator.specialty).toBe("cardiology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 3 });
    expect(calculator.references[0].pmid).toBe("22939607");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
