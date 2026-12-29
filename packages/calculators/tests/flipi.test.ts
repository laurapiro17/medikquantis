import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type FlipiInput } from "../src/flipi";

const BASE: FlipiInput = {
  "ageOver60": false,
  "stageIIIorIV": false,
  "haemoglobinLow": false,
  "nodalAreasOver4": false,
  "ldhElevated": false
};

const run = (over: Partial<FlipiInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("flipi calculator", () => {
  it("case 1: score 0 is FLIPI_LOW", () => {
    expect(run({})).toEqual({ score: 0, code: "FLIPI_LOW" });
  });

  it("case 2: score 2 is FLIPI_INTERMEDIATE", () => {
    expect(run({"ageOver60": true, "stageIIIorIV": true})).toEqual({ score: 2, code: "FLIPI_INTERMEDIATE" });
  });

  it("case 3: score 5 is FLIPI_HIGH", () => {
    expect(run({"ageOver60": true, "stageIIIorIV": true, "haemoglobinLow": true, "nodalAreasOver4": true, "ldhElevated": true})).toEqual({ score: 5, code: "FLIPI_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(1).recommendationCode).toBe("FLIPI_LOW");
    expect(interpret(2).recommendationCode).toBe("FLIPI_INTERMEDIATE");
    expect(interpret(2).recommendationCode).toBe("FLIPI_INTERMEDIATE");
    expect(interpret(3).recommendationCode).toBe("FLIPI_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("flipi");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 5 });
    expect(calculator.references[0].pmid).toBe("15126323");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
