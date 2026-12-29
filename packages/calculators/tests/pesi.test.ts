import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type PesiInput } from "../src/pesi";

const BASE: PesiInput = {
  "age": 50,
  "male": false,
  "cancer": false,
  "heartFailure": false,
  "chronicLungDisease": false,
  "pulse110": false,
  "systolicBelow100": false,
  "respiratoryRate30": false,
  "temperatureBelow36": false,
  "alteredMentalStatus": false,
  "saturationBelow90": false
};

const run = (over: Partial<PesiInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("pesi calculator", () => {
  it("case 1: score 50 is PESI_CLASS_I", () => {
    expect(run({})).toEqual({ score: 50, code: "PESI_CLASS_I" });
  });

  it("case 2: score 80 is PESI_CLASS_II", () => {
    expect(run({"age": 70, "male": true})).toEqual({ score: 80, code: "PESI_CLASS_II" });
  });

  it("case 3: score 100 is PESI_CLASS_III", () => {
    expect(run({"age": 60, "cancer": true, "heartFailure": true})).toEqual({ score: 100, code: "PESI_CLASS_III" });
  });

  it("case 4: score 110 is PESI_CLASS_IV", () => {
    expect(run({"age": 70, "male": true, "systolicBelow100": true})).toEqual({ score: 110, code: "PESI_CLASS_IV" });
  });

  it("case 5: score 130 is PESI_CLASS_V", () => {
    expect(run({"age": 70, "alteredMentalStatus": true})).toEqual({ score: 130, code: "PESI_CLASS_V" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(65).recommendationCode).toBe("PESI_CLASS_I");
    expect(interpret(66).recommendationCode).toBe("PESI_CLASS_II");
    expect(interpret(85).recommendationCode).toBe("PESI_CLASS_II");
    expect(interpret(86).recommendationCode).toBe("PESI_CLASS_III");
    expect(interpret(105).recommendationCode).toBe("PESI_CLASS_III");
    expect(interpret(106).recommendationCode).toBe("PESI_CLASS_IV");
    expect(interpret(125).recommendationCode).toBe("PESI_CLASS_IV");
    expect(interpret(126).recommendationCode).toBe("PESI_CLASS_V");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("pesi");
    expect(calculator.specialty).toBe("pulmonology");
    expect(calculator.scoreRange).toEqual({ min: 18, max: 350 });
    expect(calculator.references[0].pmid).toBe("16020800");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
