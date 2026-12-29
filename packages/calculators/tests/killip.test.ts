import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type KillipInput } from "../src/killip";

const BASE: KillipInput = {
  "killipClass": "1"
};

const run = (over: Partial<KillipInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("killip calculator", () => {
  it("case 1: score 1 is KILLIP_I", () => {
    expect(run({})).toEqual({ score: 1, code: "KILLIP_I" });
  });

  it("case 2: score 2 is KILLIP_II", () => {
    expect(run({"killipClass": "2"})).toEqual({ score: 2, code: "KILLIP_II" });
  });

  it("case 3: score 3 is KILLIP_III", () => {
    expect(run({"killipClass": "3"})).toEqual({ score: 3, code: "KILLIP_III" });
  });

  it("case 4: score 4 is KILLIP_IV", () => {
    expect(run({"killipClass": "4"})).toEqual({ score: 4, code: "KILLIP_IV" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(1).recommendationCode).toBe("KILLIP_I");
    expect(interpret(2).recommendationCode).toBe("KILLIP_II");
    expect(interpret(2).recommendationCode).toBe("KILLIP_II");
    expect(interpret(3).recommendationCode).toBe("KILLIP_III");
    expect(interpret(3).recommendationCode).toBe("KILLIP_III");
    expect(interpret(4).recommendationCode).toBe("KILLIP_IV");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("killip");
    expect(calculator.specialty).toBe("cardiology");
    expect(calculator.scoreRange).toEqual({ min: 1, max: 4 });
    expect(calculator.references[0].pmid).toBe("6059183");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
