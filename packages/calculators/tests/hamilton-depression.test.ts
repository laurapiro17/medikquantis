import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type HamiltonDepressionInput } from "../src/hamilton-depression";

const BASE: HamiltonDepressionInput = {
  "depressedMood": "0",
  "guilt": "0",
  "suicide": "0",
  "insomniaEarly": "0",
  "insomniaMiddle": "0",
  "insomniaLate": "0",
  "work": "0",
  "retardation": "0",
  "agitation": "0",
  "anxietyPsychic": "0",
  "anxietySomatic": "0",
  "somaticGastrointestinal": "0",
  "somaticGeneral": "0",
  "genital": "0",
  "hypochondriasis": "0",
  "weightLoss": "0",
  "insight": "0"
};

const run = (over: Partial<HamiltonDepressionInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("hamilton-depression calculator", () => {
  it("case 1: score 0 is HAMD_NORMAL", () => {
    expect(run({})).toEqual({ score: 0, code: "HAMD_NORMAL" });
  });

  it("case 2: score 8 is HAMD_MILD", () => {
    expect(run({"depressedMood": "4", "work": "4"})).toEqual({ score: 8, code: "HAMD_MILD" });
  });

  it("case 3: score 14 is HAMD_MODERATE", () => {
    expect(run({"depressedMood": "4", "work": "4", "guilt": "4", "insomniaLate": "2"})).toEqual({ score: 14, code: "HAMD_MODERATE" });
  });

  it("case 4: score 19 is HAMD_SEVERE", () => {
    expect(run({"depressedMood": "4", "work": "4", "guilt": "4", "suicide": "4", "anxietyPsychic": "3"})).toEqual({ score: 19, code: "HAMD_SEVERE" });
  });

  it("case 5: score 52 is HAMD_VERY_SEVERE", () => {
    expect(run({"depressedMood": "4", "guilt": "4", "suicide": "4", "insomniaEarly": "2", "insomniaMiddle": "2", "insomniaLate": "2", "work": "4", "retardation": "4", "agitation": "4", "anxietyPsychic": "4", "anxietySomatic": "4", "somaticGastrointestinal": "2", "somaticGeneral": "2", "genital": "2", "hypochondriasis": "4", "weightLoss": "2", "insight": "2"})).toEqual({ score: 52, code: "HAMD_VERY_SEVERE" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(7).recommendationCode).toBe("HAMD_NORMAL");
    expect(interpret(8).recommendationCode).toBe("HAMD_MILD");
    expect(interpret(13).recommendationCode).toBe("HAMD_MILD");
    expect(interpret(14).recommendationCode).toBe("HAMD_MODERATE");
    expect(interpret(18).recommendationCode).toBe("HAMD_MODERATE");
    expect(interpret(19).recommendationCode).toBe("HAMD_SEVERE");
    expect(interpret(22).recommendationCode).toBe("HAMD_SEVERE");
    expect(interpret(23).recommendationCode).toBe("HAMD_VERY_SEVERE");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("hamilton-depression");
    expect(calculator.specialty).toBe("psychiatry");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 52 });
    expect(calculator.references[0].pmid).toBe("14399272");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
