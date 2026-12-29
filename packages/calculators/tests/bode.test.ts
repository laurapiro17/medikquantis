import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type BodeInput } from "../src/bode";

const BASE: BodeInput = {
  "bmi": "0",
  "fev1": "0",
  "dyspnoea": "0",
  "walkDistance": "0"
};

const run = (over: Partial<BodeInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("bode calculator", () => {
  it("case 1: score 0 is BODE_Q1", () => {
    expect(run({})).toEqual({ score: 0, code: "BODE_Q1" });
  });

  it("case 2: score 4 is BODE_Q2", () => {
    expect(run({"fev1": "2", "dyspnoea": "1", "bmi": "1"})).toEqual({ score: 4, code: "BODE_Q2" });
  });

  it("case 3: score 6 is BODE_Q3", () => {
    expect(run({"fev1": "2", "dyspnoea": "2", "walkDistance": "2"})).toEqual({ score: 6, code: "BODE_Q3" });
  });

  it("case 4: score 10 is BODE_Q4", () => {
    expect(run({"bmi": "1", "fev1": "3", "dyspnoea": "3", "walkDistance": "3"})).toEqual({ score: 10, code: "BODE_Q4" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(2).recommendationCode).toBe("BODE_Q1");
    expect(interpret(3).recommendationCode).toBe("BODE_Q2");
    expect(interpret(4).recommendationCode).toBe("BODE_Q2");
    expect(interpret(5).recommendationCode).toBe("BODE_Q3");
    expect(interpret(6).recommendationCode).toBe("BODE_Q3");
    expect(interpret(7).recommendationCode).toBe("BODE_Q4");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("bode");
    expect(calculator.specialty).toBe("pulmonology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 10 });
    expect(calculator.references[0].pmid).toBe("14999112");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
