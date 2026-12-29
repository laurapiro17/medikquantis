import { describe, expect, it } from "vitest";
import { calculator, formula, type SevereCapInput } from "../src/severe-cap";

const BASE: SevereCapInput = {
  "septicShock": false,
  "mechanicalVentilation": false,
  "respiratoryRate30": false,
  "pafi250": false,
  "multilobar": false,
  "confusion": false,
  "bun20": false,
  "leukopenia": false,
  "thrombocytopenia": false,
  "hypothermia": false,
  "hypotension": false
};

const run = (over: Partial<SevereCapInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("severe-cap calculator", () => {
  it("case 1: score 0 is SEVERE_CAP_NO", () => {
    expect(run({})).toEqual({ score: 0, code: "SEVERE_CAP_NO" });
  });

  it("case 2: score 2 is SEVERE_CAP_NO", () => {
    expect(run({"confusion": true, "bun20": true})).toEqual({ score: 2, code: "SEVERE_CAP_NO" });
  });

  it("case 3: score 3 is SEVERE_CAP_MINOR", () => {
    expect(run({"confusion": true, "bun20": true, "multilobar": true})).toEqual({ score: 3, code: "SEVERE_CAP_MINOR" });
  });

  it("case 4: score 0 is SEVERE_CAP_MAJOR", () => {
    expect(run({"septicShock": true})).toEqual({ score: 0, code: "SEVERE_CAP_MAJOR" });
  });

  it("case 5: score 1 is SEVERE_CAP_MAJOR", () => {
    expect(run({"mechanicalVentilation": true, "confusion": true})).toEqual({ score: 1, code: "SEVERE_CAP_MAJOR" });
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("severe-cap");
    expect(calculator.specialty).toBe("pulmonology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 9 });
    expect(calculator.references[0].pmid).toBe("17278083");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
