import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type Mipss70Input } from "../src/mipss70";

const BASE: Mipss70Input = {
  "hemoglobinLow": false,
  "leukocytesHigh": false,
  "plateletsLow": false,
  "blastsHigh": false,
  "fibrosisHigh": false,
  "constitutionalSymptoms": false,
  "noCalrType1": false,
  "highRiskMutations": "0"
};

const run = (over: Partial<Mipss70Input>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("mipss70 calculator", () => {
  it("case 1: score 0 is MIPSS70_LOW", () => {
    expect(run({})).toEqual({ score: 0, code: "MIPSS70_LOW" });
  });

  it("case 2: score 2 is MIPSS70_INTERMEDIATE", () => {
    expect(run({"noCalrType1": true, "highRiskMutations": "1"})).toEqual({ score: 2, code: "MIPSS70_INTERMEDIATE" });
  });

  it("case 3: score 5 is MIPSS70_HIGH", () => {
    expect(run({"leukocytesHigh": true, "plateletsLow": true, "highRiskMutations": "1"})).toEqual({ score: 5, code: "MIPSS70_HIGH" });
  });

  it("case 4: score 11 is MIPSS70_HIGH", () => {
    expect(run({"hemoglobinLow": true, "leukocytesHigh": true, "plateletsLow": true, "blastsHigh": true, "fibrosisHigh": true, "constitutionalSymptoms": true, "noCalrType1": true, "highRiskMutations": "2"})).toEqual({ score: 11, code: "MIPSS70_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(1).recommendationCode).toBe("MIPSS70_LOW");
    expect(interpret(2).recommendationCode).toBe("MIPSS70_INTERMEDIATE");
    expect(interpret(4).recommendationCode).toBe("MIPSS70_INTERMEDIATE");
    expect(interpret(5).recommendationCode).toBe("MIPSS70_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("mipss70");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 11 });
    expect(calculator.references[0].pmid).toBe("29226763");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
