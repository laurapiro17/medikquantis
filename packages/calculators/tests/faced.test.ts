import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type FacedInput } from "../src/faced";

const BASE: FacedInput = {
  "fev1Below50": false,
  "age70": false,
  "pseudomonas": false,
  "lobes3": false,
  "dyspnoea": false
};

const run = (over: Partial<FacedInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("faced calculator", () => {
  it("case 1: score 0 is FACED_MILD", () => {
    expect(run({})).toEqual({ score: 0, code: "FACED_MILD" });
  });

  it("case 2: score 3 is FACED_MODERATE", () => {
    expect(run({"age70": true, "lobes3": true})).toEqual({ score: 3, code: "FACED_MODERATE" });
  });

  it("case 3: score 7 is FACED_SEVERE", () => {
    expect(run({"fev1Below50": true, "age70": true, "pseudomonas": true, "lobes3": true, "dyspnoea": true})).toEqual({ score: 7, code: "FACED_SEVERE" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(2).recommendationCode).toBe("FACED_MILD");
    expect(interpret(3).recommendationCode).toBe("FACED_MODERATE");
    expect(interpret(4).recommendationCode).toBe("FACED_MODERATE");
    expect(interpret(5).recommendationCode).toBe("FACED_SEVERE");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("faced");
    expect(calculator.specialty).toBe("pulmonology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 7 });
    expect(calculator.references[0].pmid).toBe("24232697");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
