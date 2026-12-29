import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type SgarbossaInput } from "../src/sgarbossa";

const BASE: SgarbossaInput = {
  "concordantElevation": false,
  "concordantDepression": false,
  "discordantElevation": false
};

const run = (over: Partial<SgarbossaInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("sgarbossa calculator", () => {
  it("case 1: score 0 is SGARBOSSA_NEGATIVE", () => {
    expect(run({})).toEqual({ score: 0, code: "SGARBOSSA_NEGATIVE" });
  });

  it("case 2: score 2 is SGARBOSSA_NEGATIVE", () => {
    expect(run({"discordantElevation": true})).toEqual({ score: 2, code: "SGARBOSSA_NEGATIVE" });
  });

  it("case 3: score 3 is SGARBOSSA_POSITIVE", () => {
    expect(run({"concordantDepression": true})).toEqual({ score: 3, code: "SGARBOSSA_POSITIVE" });
  });

  it("case 4: score 10 is SGARBOSSA_POSITIVE", () => {
    expect(run({"concordantElevation": true, "concordantDepression": true, "discordantElevation": true})).toEqual({ score: 10, code: "SGARBOSSA_POSITIVE" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(2).recommendationCode).toBe("SGARBOSSA_NEGATIVE");
    expect(interpret(3).recommendationCode).toBe("SGARBOSSA_POSITIVE");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("sgarbossa");
    expect(calculator.specialty).toBe("cardiology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 10 });
    expect(calculator.references[0].pmid).toBe("8559200");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
