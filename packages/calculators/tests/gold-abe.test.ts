import { describe, expect, it } from "vitest";
import { calculator, formula, type GoldAbeInput } from "../src/gold-abe";

const BASE: GoldAbeInput = {
  "symptoms": "few",
  "exacerbations": "none"
};

const run = (over: Partial<GoldAbeInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("gold-abe calculator", () => {
  it("case 1: score 0 is GOLD_A", () => {
    expect(run({})).toEqual({ score: 0, code: "GOLD_A" });
  });

  it("case 2: score 1 is GOLD_B", () => {
    expect(run({"symptoms": "many"})).toEqual({ score: 1, code: "GOLD_B" });
  });

  it("case 3: score 2 is GOLD_E_ONE_MODERATE", () => {
    expect(run({"exacerbations": "oneModerate"})).toEqual({ score: 2, code: "GOLD_E_ONE_MODERATE" });
  });

  it("case 4: score 2 is GOLD_E", () => {
    expect(run({"symptoms": "many", "exacerbations": "twoOrAdmission"})).toEqual({ score: 2, code: "GOLD_E" });
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("gold-abe");
    expect(calculator.specialty).toBe("pulmonology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 2 });
    expect(calculator.references[0].pmid).toBe("43180399");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
