import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type BsiInput } from "../src/bsi";

const BASE: BsiInput = {
  "age": "0",
  "bmiBelow185": false,
  "fev1": "0",
  "hospitalAdmission": false,
  "exacerbations3": false,
  "dyspnoea": "0",
  "colonisation": "0",
  "extensive": false
};

const run = (over: Partial<BsiInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("bsi calculator", () => {
  it("case 1: score 0 is BSI_MILD", () => {
    expect(run({})).toEqual({ score: 0, code: "BSI_MILD" });
  });

  it("case 2: score 5 is BSI_MODERATE", () => {
    expect(run({"age": "2", "fev1": "1", "exacerbations3": true})).toEqual({ score: 5, code: "BSI_MODERATE" });
  });

  it("case 3: score 9 is BSI_SEVERE", () => {
    expect(run({"age": "4", "hospitalAdmission": true})).toEqual({ score: 9, code: "BSI_SEVERE" });
  });

  it("case 4: score 25 is BSI_SEVERE", () => {
    expect(run({"age": "6", "bmiBelow185": true, "fev1": "3", "hospitalAdmission": true, "exacerbations3": true, "dyspnoea": "3", "colonisation": "3", "extensive": true})).toEqual({ score: 25, code: "BSI_SEVERE" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(4).recommendationCode).toBe("BSI_MILD");
    expect(interpret(5).recommendationCode).toBe("BSI_MODERATE");
    expect(interpret(8).recommendationCode).toBe("BSI_MODERATE");
    expect(interpret(9).recommendationCode).toBe("BSI_SEVERE");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("bsi");
    expect(calculator.specialty).toBe("pulmonology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 25 });
    expect(calculator.references[0].pmid).toBe("24328736");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
