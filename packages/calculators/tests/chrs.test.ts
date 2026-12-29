import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type ChrsInput } from "../src/chrs";

const BASE: ChrsInput = {
  "mutationProfile": "dnmt3a",
  "vafHigh": false,
  "rdwHigh": false,
  "mcvHigh": false,
  "cytopenia": false,
  "age65": false
};

const run = (over: Partial<ChrsInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("chrs calculator", () => {
  it("case 1: score 7.5 is CHRS_LOW", () => {
    expect(run({})).toEqual({ score: 7.5, code: "CHRS_LOW" });
  });

  it("case 2: score 9.5 is CHRS_LOW", () => {
    expect(run({"mutationProfile": "single-other", "vafHigh": true, "age65": true})).toEqual({ score: 9.5, code: "CHRS_LOW" });
  });

  it("case 3: score 10 is CHRS_INTERMEDIATE", () => {
    expect(run({"mutationProfile": "single-high", "age65": true})).toEqual({ score: 10, code: "CHRS_INTERMEDIATE" });
  });

  it("case 4: score 12.5 is CHRS_HIGH", () => {
    expect(run({"mutationProfile": "multiple-high", "vafHigh": true, "cytopenia": true, "age65": true})).toEqual({ score: 12.5, code: "CHRS_HIGH" });
  });

  it("case 5: score 15.5 is CHRS_HIGH", () => {
    expect(run({"mutationProfile": "multiple-high", "vafHigh": true, "rdwHigh": true, "mcvHigh": true, "cytopenia": true, "age65": true})).toEqual({ score: 15.5, code: "CHRS_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(9.5).recommendationCode).toBe("CHRS_LOW");
    expect(interpret(10.0).recommendationCode).toBe("CHRS_INTERMEDIATE");
    expect(interpret(12).recommendationCode).toBe("CHRS_INTERMEDIATE");
    expect(interpret(12.5).recommendationCode).toBe("CHRS_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("chrs");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: 7.5, max: 15.5 });
    expect(calculator.references[0].pmid).toBe("37483562");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
