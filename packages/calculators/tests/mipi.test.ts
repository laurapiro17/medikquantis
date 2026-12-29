import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type MipiInput } from "../src/mipi";

const BASE: MipiInput = {
  "age": 60,
  "ldhRatio": 1,
  "leukocytes": 8,
  "ecogOver1": false
};

const run = (over: Partial<MipiInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("mipi calculator", () => {
  it("case 1: score 5.2419 is MIPI_LOW", () => {
    expect(run({"age": 50, "leukocytes": 5})).toEqual({ score: 5.2419, code: "MIPI_LOW" });
  });

  it("case 2: score 5.8782 is MIPI_INTERMEDIATE", () => {
    expect(run({"leukocytes": 10})).toEqual({ score: 5.8782, code: "MIPI_INTERMEDIATE" });
  });

  it("case 3: score 7.9659 is MIPI_HIGH", () => {
    expect(run({"age": 75, "ldhRatio": 2, "leukocytes": 30, "ecogOver1": true})).toEqual({ score: 7.9659, code: "MIPI_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(5.6999).recommendationCode).toBe("MIPI_LOW");
    expect(interpret(5.7).recommendationCode).toBe("MIPI_INTERMEDIATE");
    expect(interpret(6.1999).recommendationCode).toBe("MIPI_INTERMEDIATE");
    expect(interpret(6.2).recommendationCode).toBe("MIPI_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("mipi");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 12 });
    expect(calculator.references[0].pmid).toBe("17962512");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
