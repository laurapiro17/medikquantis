import { describe, expect, it } from "vitest";
import { calculator, formula, type DukeTreadmillInput } from "../src/duke-treadmill";

const BASE: DukeTreadmillInput = {
  "exerciseMinutes": 9,
  "stDeviation": 0,
  "angina": "0"
};

const run = (over: Partial<DukeTreadmillInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("duke-treadmill calculator", () => {
  it("case 1: score 9 is DUKE_TREADMILL_LOW", () => {
    expect(run({"exerciseMinutes": 9})).toEqual({ score: 9, code: "DUKE_TREADMILL_LOW" });
  });

  it("case 2: score 5 is DUKE_TREADMILL_LOW", () => {
    expect(run({"exerciseMinutes": 5})).toEqual({ score: 5, code: "DUKE_TREADMILL_LOW" });
  });

  it("case 3: score 4.5 is DUKE_TREADMILL_MODERATE", () => {
    expect(run({"exerciseMinutes": 4.5})).toEqual({ score: 4.5, code: "DUKE_TREADMILL_MODERATE" });
  });

  it("case 4: score -10 is DUKE_TREADMILL_MODERATE", () => {
    expect(run({"exerciseMinutes": 4, "stDeviation": 2, "angina": "1"})).toEqual({ score: -10, code: "DUKE_TREADMILL_MODERATE" });
  });

  it("case 5: score -15 is DUKE_TREADMILL_HIGH", () => {
    expect(run({"exerciseMinutes": 3, "stDeviation": 2, "angina": "2"})).toEqual({ score: -15, code: "DUKE_TREADMILL_HIGH" });
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("duke-treadmill");
    expect(calculator.specialty).toBe("cardiology");
    expect(calculator.scoreRange).toEqual({ min: -58, max: 30 });
    expect(calculator.references[0].pmid).toBe("1875969");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
