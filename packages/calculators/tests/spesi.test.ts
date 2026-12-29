import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type SpesiInput } from "../src/spesi";

const BASE: SpesiInput = {
  "ageOver80": false,
  "cancer": false,
  "cardiopulmonaryDisease": false,
  "pulse110": false,
  "systolicBelow100": false,
  "saturationBelow90": false
};

const run = (over: Partial<SpesiInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("spesi calculator", () => {
  it("case 1: score 0 is SPESI_LOW", () => {
    expect(run({})).toEqual({ score: 0, code: "SPESI_LOW" });
  });

  it("case 2: score 1 is SPESI_HIGH", () => {
    expect(run({"cancer": true})).toEqual({ score: 1, code: "SPESI_HIGH" });
  });

  it("case 3: score 3 is SPESI_HIGH", () => {
    expect(run({"ageOver80": true, "pulse110": true, "saturationBelow90": true})).toEqual({ score: 3, code: "SPESI_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(0).recommendationCode).toBe("SPESI_LOW");
    expect(interpret(1).recommendationCode).toBe("SPESI_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("spesi");
    expect(calculator.specialty).toBe("pulmonology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 6 });
    expect(calculator.references[0].pmid).toBe("20696966");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
