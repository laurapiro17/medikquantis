import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type CaineWernickeInput } from "../src/caine-wernicke";

const BASE: CaineWernickeInput = {
  "dietaryDeficiency": false,
  "oculomotor": false,
  "cerebellar": false,
  "mentalState": false
};

const run = (over: Partial<CaineWernickeInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("caine-wernicke calculator", () => {
  it("case 1: score 0 is CAINE_NOT_MET", () => {
    expect(run({})).toEqual({ score: 0, code: "CAINE_NOT_MET" });
  });

  it("case 2: score 1 is CAINE_NOT_MET", () => {
    expect(run({"oculomotor": true})).toEqual({ score: 1, code: "CAINE_NOT_MET" });
  });

  it("case 3: score 2 is CAINE_MET", () => {
    expect(run({"dietaryDeficiency": true, "cerebellar": true})).toEqual({ score: 2, code: "CAINE_MET" });
  });

  it("case 4: score 4 is CAINE_MET", () => {
    expect(run({"dietaryDeficiency": true, "oculomotor": true, "cerebellar": true, "mentalState": true})).toEqual({ score: 4, code: "CAINE_MET" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(1).recommendationCode).toBe("CAINE_NOT_MET");
    expect(interpret(2).recommendationCode).toBe("CAINE_MET");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("caine-wernicke");
    expect(calculator.specialty).toBe("psychiatry");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 4 });
    expect(calculator.references[0].pmid).toBe("9010400");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
