import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type PsiInput } from "../src/psi";

const BASE: PsiInput = {
  "age": 50,
  "sex": "male",
  "nursingHome": false,
  "neoplasticDisease": false,
  "liverDisease": false,
  "heartFailure": false,
  "cerebrovascularDisease": false,
  "renalDisease": false,
  "alteredMentalStatus": false,
  "respiratoryRate30": false,
  "systolicBelow90": false,
  "temperatureAbnormal": false,
  "pulse125": false,
  "phBelow735": false,
  "bun30": false,
  "sodiumBelow130": false,
  "glucose250": false,
  "hematocritBelow30": false,
  "hypoxaemia": false,
  "pleuralEffusion": false
};

const run = (over: Partial<PsiInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("psi calculator", () => {
  it("case 1: score 50 is PSI_CLASS_I_II", () => {
    expect(run({})).toEqual({ score: 50, code: "PSI_CLASS_I_II" });
  });

  it("case 2: score 75 is PSI_CLASS_III", () => {
    expect(run({"age": 85, "sex": "female"})).toEqual({ score: 75, code: "PSI_CLASS_III" });
  });

  it("case 3: score 100 is PSI_CLASS_IV", () => {
    expect(run({"age": 70, "heartFailure": true, "respiratoryRate30": true})).toEqual({ score: 100, code: "PSI_CLASS_IV" });
  });

  it("case 4: score 140 is PSI_CLASS_V", () => {
    expect(run({"age": 80, "neoplasticDisease": true, "phBelow735": true})).toEqual({ score: 140, code: "PSI_CLASS_V" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(70).recommendationCode).toBe("PSI_CLASS_I_II");
    expect(interpret(71).recommendationCode).toBe("PSI_CLASS_III");
    expect(interpret(90).recommendationCode).toBe("PSI_CLASS_III");
    expect(interpret(91).recommendationCode).toBe("PSI_CLASS_IV");
    expect(interpret(130).recommendationCode).toBe("PSI_CLASS_IV");
    expect(interpret(131).recommendationCode).toBe("PSI_CLASS_V");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("psi");
    expect(calculator.specialty).toBe("pulmonology");
    expect(calculator.scoreRange).toEqual({ min: 8, max: 405 });
    expect(calculator.references[0].pmid).toBe("8995086");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
