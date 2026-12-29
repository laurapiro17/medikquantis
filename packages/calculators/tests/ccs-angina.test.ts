import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type CcsAnginaInput } from "../src/ccs-angina";

const BASE: CcsAnginaInput = {
  "ccsClass": "1"
};

const run = (over: Partial<CcsAnginaInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("ccs-angina calculator", () => {
  it("case 1: score 1 is CCS_I", () => {
    expect(run({})).toEqual({ score: 1, code: "CCS_I" });
  });

  it("case 2: score 2 is CCS_II", () => {
    expect(run({"ccsClass": "2"})).toEqual({ score: 2, code: "CCS_II" });
  });

  it("case 3: score 3 is CCS_III", () => {
    expect(run({"ccsClass": "3"})).toEqual({ score: 3, code: "CCS_III" });
  });

  it("case 4: score 4 is CCS_IV", () => {
    expect(run({"ccsClass": "4"})).toEqual({ score: 4, code: "CCS_IV" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(1).recommendationCode).toBe("CCS_I");
    expect(interpret(2).recommendationCode).toBe("CCS_II");
    expect(interpret(2).recommendationCode).toBe("CCS_II");
    expect(interpret(3).recommendationCode).toBe("CCS_III");
    expect(interpret(3).recommendationCode).toBe("CCS_III");
    expect(interpret(4).recommendationCode).toBe("CCS_IV");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("ccs-angina");
    expect(calculator.specialty).toBe("cardiology");
    expect(calculator.scoreRange).toEqual({ min: 1, max: 4 });
    expect(calculator.references[0].pmid).toBe("947585");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
