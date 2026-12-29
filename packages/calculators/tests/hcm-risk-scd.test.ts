import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type HcmRiskScdInput } from "../src/hcm-risk-scd";

const BASE: HcmRiskScdInput = {
  "age": 45,
  "maxWallThickness": 18,
  "leftAtrialDiameter": 40,
  "maxLvotGradient": 10,
  "familyHistoryScd": false,
  "nsvt": false,
  "unexplainedSyncope": false
};

const run = (over: Partial<HcmRiskScdInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("hcm-risk-scd calculator", () => {
  it("case 1: score 1.77 is HCM_SCD_LOW", () => {
    expect(run({})).toEqual({ score: 1.77, code: "HCM_SCD_LOW" });
  });

  it("case 2: score 4.53 is HCM_SCD_INTERMEDIATE", () => {
    expect(run({"leftAtrialDiameter": 45, "nsvt": true})).toEqual({ score: 4.53, code: "HCM_SCD_INTERMEDIATE" });
  });

  it("case 3: score 10.18 is HCM_SCD_HIGH", () => {
    expect(run({"age": 30, "maxWallThickness": 28, "nsvt": true, "familyHistoryScd": true})).toEqual({ score: 10.18, code: "HCM_SCD_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(3.99).recommendationCode).toBe("HCM_SCD_LOW");
    expect(interpret(4.0).recommendationCode).toBe("HCM_SCD_INTERMEDIATE");
    expect(interpret(5.99).recommendationCode).toBe("HCM_SCD_INTERMEDIATE");
    expect(interpret(6.0).recommendationCode).toBe("HCM_SCD_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("hcm-risk-scd");
    expect(calculator.specialty).toBe("cardiology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 100 });
    expect(calculator.references[0].pmid).toBe("24126876");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
