import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type MmrcDyspneaInput } from "../src/mmrc-dyspnea";

const BASE: MmrcDyspneaInput = {
  "grade": "0"
};

const run = (over: Partial<MmrcDyspneaInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("mmrc-dyspnea calculator", () => {
  it("case 1: score 0 is MMRC_FEW_SYMPTOMS", () => {
    expect(run({})).toEqual({ score: 0, code: "MMRC_FEW_SYMPTOMS" });
  });

  it("case 2: score 1 is MMRC_FEW_SYMPTOMS", () => {
    expect(run({"grade": "1"})).toEqual({ score: 1, code: "MMRC_FEW_SYMPTOMS" });
  });

  it("case 3: score 2 is MMRC_MORE_SYMPTOMS", () => {
    expect(run({"grade": "2"})).toEqual({ score: 2, code: "MMRC_MORE_SYMPTOMS" });
  });

  it("case 4: score 4 is MMRC_MORE_SYMPTOMS", () => {
    expect(run({"grade": "4"})).toEqual({ score: 4, code: "MMRC_MORE_SYMPTOMS" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(1).recommendationCode).toBe("MMRC_FEW_SYMPTOMS");
    expect(interpret(2).recommendationCode).toBe("MMRC_MORE_SYMPTOMS");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("mmrc-dyspnea");
    expect(calculator.specialty).toBe("pulmonology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 4 });
    expect(calculator.references[0].pmid).toBe("10377201");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
