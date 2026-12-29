import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type LightCriteriaInput } from "../src/light-criteria";

const BASE: LightCriteriaInput = {
  "pleuralProtein": 20,
  "serumProtein": 70,
  "pleuralLdh": 80,
  "serumLdh": 200,
  "ldhUpperLimit": 250
};

const run = (over: Partial<LightCriteriaInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("light-criteria calculator", () => {
  it("case 1: score 0 is LIGHT_TRANSUDATE", () => {
    expect(run({})).toEqual({ score: 0, code: "LIGHT_TRANSUDATE" });
  });

  it("case 2: score 0 is LIGHT_TRANSUDATE", () => {
    expect(run({"pleuralProtein": 35})).toEqual({ score: 0, code: "LIGHT_TRANSUDATE" });
  });

  it("case 3: score 1 is LIGHT_EXUDATE", () => {
    expect(run({"pleuralProtein": 36})).toEqual({ score: 1, code: "LIGHT_EXUDATE" });
  });

  it("case 4: score 1 is LIGHT_EXUDATE", () => {
    expect(run({"pleuralLdh": 170, "serumLdh": 300})).toEqual({ score: 1, code: "LIGHT_EXUDATE" });
  });

  it("case 5: score 3 is LIGHT_EXUDATE", () => {
    expect(run({"pleuralProtein": 45, "pleuralLdh": 400})).toEqual({ score: 3, code: "LIGHT_EXUDATE" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(0).recommendationCode).toBe("LIGHT_TRANSUDATE");
    expect(interpret(1).recommendationCode).toBe("LIGHT_EXUDATE");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("light-criteria");
    expect(calculator.specialty).toBe("pulmonology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 3 });
    expect(calculator.references[0].pmid).toBe("4642731");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
